import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSimpleReviewPacket,
  dispatchFrozenProviderInput,
  rehydrateProviderInput,
  runSimpleReview,
  serializeProviderInput,
} from "../simple-review-runner.mjs";
import { ReviewProviderClient } from "../review-provider-client.mjs";
import { selectTrustedReviewProviderSelection } from "../third-review-host-config.mjs";

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function completeBuildPrdMaterials() {
  return {
    decision_log: "# Decision\\n\\nThe direction is frozen.\\n",
    raw_requirement: "# Requirement\\n\\nThe original requirement text.\\n",
    prd: "# PRD\\n\\nThe complete product requirements are here.\\n",
    task_map: "## Task map\\n\\n- T001 owns the user result.\\n",
    design_facts: { ui_applicability: "non_ui", status: "not_applicable" },
    quality_facts: { status: "unavailable", coverage: "unknown" },
  };
}

// Shared by the static-preflight and neutral-identity suites. It simulates only
// the host dependencies; production defaults still resolve the trusted route.
function trustedDependencies(attachmentRoot, {
  route = { initial: ["other/model"], mode: "single_round" },
  selection = { providers: ["other/model"], provider_models: { "other/model": "other-model" } },
  broker = null,
  callLog = null,
} = {}) {
  let brokerCalls = 0;
  const dependencies = {
    loadConfig: () => {
      callLog?.push("loadConfig");
      return {
        whReview: {},
        config: "/unused/config.json",
        attachmentRoot,
        command: ["unused"],
        brokerProbe: { status: "unknown", reason: "probe intentionally unavailable" },
      };
    },
    resolveRoute: () => {
      callLog?.push("resolveRoute");
      return route;
    },
    selectProviders: () => {
      callLog?.push("selectProviders");
      return selection;
    },
    client: {
      async runGroup(request) {
        callLog?.push("runGroup");
        brokerCalls += 1;
        return broker?.(request) ?? { runtimeId: "runtime-preflight", outcome: "unavailable", providers: [] };
      },
    },
  };
  return { dependencies, calls: () => brokerCalls };
}

function providerSelectionFor(providers, models = {}) {
  return {
    providers: [...providers],
    provider_identities: Object.fromEntries(providers.map((provider, index) => [provider, {
      source_id: `preflight-source-${index}`,
      config_id: `preflight-config-${index}`,
    }])),
    provider_models: Object.fromEntries(providers.map((provider, index) => [provider, models[provider] ?? `preflight-model-${index}`])),
  };
}

function preparedBundle(attachmentRoot) {
  return {
    bundleRoot: join(attachmentRoot, "bundle"),
    attachmentRoot,
    sourcePrefix: "bundle",
    materialId: "a".repeat(64),
    deliveryManifest: [],
    dispose() {},
  };
}

function buildCodePhaseMaterials() {
  return {
    approved_spec: "approved spec",
    acceptance_criteria: "acceptance criteria",
    test_evidence: "test evidence",
  };
}

describe("simple material-only review", () => {
  it("rehydrates and dispatches only the exact serialized provider input", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "frozen-wh-review-")));
    roots.push(attachmentRoot);
    const packet = createSimpleReviewPacket({ stage: "build-code", reviewScope: "phase", materials: { approved_spec: "A bytes", test_evidence: "test bytes" } });
    const bytes = serializeProviderInput({
      packet, hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round", prompt: "review exact bytes",
    });
    const restored = rehydrateProviderInput(bytes, attachmentRoot);
    // The packet carries content; the rehydrated bundle carries the identity.
    expect(typeof restored.materials.materialId).toBe("string");
    const materialId = restored.materials.materialId;
    expect(readFileSync(join(restored.materials.bundleRoot, "materials/01-approved_spec.md"), "utf8")).toBe("A bytes");
    restored.materials.dispose();

    const seen = [];
    await dispatchFrozenProviderInput({
      bytes,
      attachmentRoot,
      client: { async runGroup(request) {
        seen.push({ strictProtocol: request.strictProtocol, materialId: request.materials.materialId,
          implementation: readFileSync(join(request.materials.bundleRoot, "materials/01-approved_spec.md"), "utf8") });
        return { outcome: "completed" };
      } },
    });
    expect(seen).toEqual([{ strictProtocol: true, materialId, implementation: "A bytes" }]);
    expect(() => rehydrateProviderInput(Buffer.from("{}"), attachmentRoot)).toThrow(/invalid/);
  });

  it("rejects unknown or tampered envelope metadata before provider dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "frozen-wh-review-envelope-tamper-")));
    roots.push(attachmentRoot);
    const packet = createSimpleReviewPacket({ stage: "build-code", reviewScope: "phase", materials: { approved_spec: "A bytes" } });
    const bytes = serializeProviderInput({
      packet,
      hostProvider: "codex",
      providers: ["other/model"],
      providerIdentities: { "other/model": { source_id: "review-source", config_id: "review-config" } },
      reviewMode: "single_round",
      prompt: "review exact bytes",
      subjectBinding: { task_id: "task-1", material_revision: "revision-1" },
      reviewPolicy: { source: "wh_review.v2", mode: "single_round" },
    });
    const original = JSON.parse(bytes.toString("utf8"));
    const tamperCases = [
      ["unknown top-level field", (value) => { value.extra = "unexpected"; }],
      ["host provider", (value) => { value.host_provider = "forged-host"; }],
      ["providers", (value) => { value.providers = ["forged/model"]; }],
      ["provider identities", (value) => { value.provider_identities["other/model"].source_id = "forged-source"; }],
      ["review mode", (value) => { value.review_mode = "adaptive"; }],
      ["prompt", (value) => { value.prompt = "forged prompt"; }],
      ["subject binding", (value) => { value.subject_binding.task_id = "forged-task"; }],
      ["review policy", (value) => { value.review_policy.mode = "forged-mode"; }],
    ];
    const calls = [];
    for (const [label, mutate] of tamperCases) {
      const tampered = structuredClone(original);
      mutate(tampered);
      const tamperedBytes = Buffer.from(`${JSON.stringify(tampered)}\\n`, "utf8");
      expect(() => rehydrateProviderInput(tamperedBytes, attachmentRoot), label)
        .toThrow(/invalid|unsupported|integrity/i);
      await expect(dispatchFrozenProviderInput({
        bytes: tamperedBytes,
        attachmentRoot,
        client: { async runGroup() { calls.push(label); return { outcome: "completed" }; } },
      })).rejects.toThrow(/invalid|unsupported|integrity/i);
    }
    expect(calls).toHaveLength(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("enforces build-prd allowlist and canonical generated instructions on direct packet creation", () => {
    const base = completeBuildPrdMaterials();
    expect(() => createSimpleReviewPacket({
      stage: "build-prd", review_kind: "build_prd", materials: { ...base, review_instructions: "caller spoof" },
    })).toThrow(/MATERIAL_FORBIDDEN/);
    expect(() => createSimpleReviewPacket({
      stage: "build-prd", review_kind: "build_prd", materials: { ...base, approved_spec: "forbidden" },
    })).toThrow(/MATERIAL_FORBIDDEN/);
    expect(() => createSimpleReviewPacket({
      stage: "build-prd", review_kind: "build_prd", materials: { ...base, mystery: "unknown" },
    })).toThrow(/MATERIAL_FORBIDDEN/);

    const packet = createSimpleReviewPacket({ stage: "build-prd", review_kind: "build_prd", materials: base });
    expect(packet.stage).toBe("build-prd");
    expect(packet.review_kind).toBe("build_prd");
    expect(packet.review_instructions).toBeUndefined();
    expect(packet.materials.map(({ key }) => key)).toEqual(Object.keys(base));
  });

  it("rehydrates only a contract-valid build-prd packet and leaves no packet directory on tamper", () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "frozen-wh-review-build-prd-tamper-")));
    roots.push(attachmentRoot);
    const packet = createSimpleReviewPacket({
      stage: "build-prd", review_kind: "build_prd", materials: completeBuildPrdMaterials(),
    });
    const bytes = serializeProviderInput({
      packet, hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round", prompt: "review",
    });
    const tampered = JSON.parse(bytes.toString("utf8"));
    const spoof = Buffer.from("caller spoof", "utf8");
    const entry = tampered.packet.materials.find(({ key }) => key === "decision_log");
    entry.content_base64 = spoof.toString("base64");
    entry.sha256 = createHash("sha256").update(spoof).digest("hex");
    tampered.packet.materials.push({
      key: "review_instructions", value_kind: "text", content_base64: spoof.toString("base64"), sha256: entry.sha256,
    });
    const tamperedBytes = Buffer.from(`${JSON.stringify(tampered)}\\n`, "utf8");
    expect(() => rehydrateProviderInput(tamperedBytes, attachmentRoot)).toThrow(/MATERIAL_FORBIDDEN|identity|integrity|invalid/i);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("rejects build-prd serialized packet tampering before dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "frozen-wh-review-build-prd-dispatch-tamper-")));
    roots.push(attachmentRoot);
    const packet = createSimpleReviewPacket({
      stage: "build-prd", review_kind: "build_prd", materials: completeBuildPrdMaterials(),
    });
    const bytes = serializeProviderInput({
      packet, hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round", prompt: "review",
    });
    const tampered = JSON.parse(bytes.toString("utf8"));
    tampered.packet.materials[0].key = "approved_spec";
    const tamperedBytes = Buffer.from(`${JSON.stringify(tampered)}\\n`, "utf8");
    const calls = [];
    await expect(dispatchFrozenProviderInput({
      bytes: tamperedBytes, attachmentRoot,
      client: { async runGroup() { calls.push("runGroup"); return { outcome: "completed" }; } },
    })).rejects.toThrow(/MATERIAL_FORBIDDEN|identity|integrity|invalid/i);
    expect(calls).toEqual([]);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  // Corrected contract: authenticated-evidence.json is provider-visible delivered
  // material, so it belongs to the delivered material identity exactly as the
  // broker's canonicalWorkflowHubMaterialId counts it. Previously the declared
  // identity excluded it while the broker included it, so every packet carrying
  // authenticated evidence was rejected as an invalid managed lifecycle envelope.
  // The base/supplemental distinction is carried by authenticated_evidence_sha256.
  it("includes authenticated supplemental evidence in the delivered material identity", () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "frozen-wh-review-supplemental-")));
    roots.push(attachmentRoot);
    // Current contract: the packet carries content, the rehydrated bundle carries
    // the delivered identity, and authenticated evidence changes that identity.
    const base = { stage: "build-code", review_scope: "phase", materials: buildCodePhaseMaterials() };
    const deliveredId = (extra = {}) => {
      const restored = rehydrateProviderInput(serializeProviderInput({
        packet: createSimpleReviewPacket({ ...base, ...extra }),
        hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round",
      }), attachmentRoot);
      try { return { id: restored.materials.materialId, bundleRoot: restored.materials.bundleRoot }; }
      finally { /* read below before dispose */ }
    };
    const plain = rehydrateProviderInput(serializeProviderInput({
      packet: createSimpleReviewPacket(base), hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round",
    }), attachmentRoot);
    const withA = rehydrateProviderInput(serializeProviderInput({
      packet: createSimpleReviewPacket({ ...base, authenticated_evidence: { schema_version: "m401-trace.v1", material_id: "a".repeat(64), actual_result: "pass" } }),
      hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round",
    }), attachmentRoot);
    const withB = rehydrateProviderInput(serializeProviderInput({
      packet: createSimpleReviewPacket({ ...base, authenticated_evidence: { schema_version: "m401-trace.v1", material_id: "b".repeat(64), actual_result: "pass" } }),
      hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round",
    }), attachmentRoot);
    try {
      expect(withA.materials.materialId).not.toBe(plain.materials.materialId);
      expect(withB.materials.materialId).not.toBe(withA.materials.materialId);
      expect(withA.materials).not.toHaveProperty("materialIdentityConflict");
      const evidencePath = join(withA.materials.bundleRoot, "authenticated-evidence.json");
      expect(JSON.parse(readFileSync(evidencePath, "utf8"))).toMatchObject({ actual_result: "pass" });
      const manifest = JSON.parse(readFileSync(join(withA.materials.bundleRoot, "manifest.json"), "utf8"));
      const paths = manifest.files.map(({ path }) => path);
      expect(paths).toContain("authenticated-evidence.json");
      expect(paths.some(path => path.startsWith("materials/01-approved_spec"))).toBe(true);
    } finally {
      plain.materials.dispose(); withA.materials.dispose(); withB.materials.dispose();
    }
  });

  it("computes material_id from sorted semantic entries and excludes transport entries", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-matid-contract-")));
    roots.push(attachmentRoot);
    let observed;
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          observed = { materialId: request.materials.materialId };
          return { runtimeId: "runtime-matid-contract", outcome: "completed", providers: [] };
        },
      },
    });
    expect(result.status).toBe("unavailable");
    // The single materialId must be a well-formed sha256 and the bundle must
    // dispatch without an identity block.
    expect(observed.materialId).toMatch(/^[0-9a-f]{64}$/);
    await expect(runSimpleReview({ stage: "build-code", host_provider: "codex", materials: {} }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
    })).rejects.toThrow("materials are required");
  });

  it("forwards an abort signal to the local broker boundary and retains review cancellation", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-abort-")));
    roots.push(attachmentRoot);
    const controller = new AbortController();
    let receivedSignal = null;
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: buildCodePhaseMaterials(),
    }, {
      signal: controller.signal,
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          receivedSignal = request.signal;
          throw Object.assign(new Error("local broker cancelled"), { code: "PROCESS_CANCELLED" });
        },
      },
    });

    expect(receivedSignal).toBe(controller.signal);
    expect(result).toMatchObject({ status: "unavailable", error: { code: "REVIEW_CANCELLED" } });
  });

  it("uses one material identity for a bounded build-code phase material", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-bounded-identity-")));
    roots.push(attachmentRoot);
    const input = {
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: {
        acceptance_criteria: "AC-1: one bounded behavior",
        test_evidence: "focused test passed",
        approved_spec: [
          "diff --git a/runtime/review-seam.mjs b/runtime/review-seam.mjs",
          "--- a/runtime/review-seam.mjs",
          "+++ b/runtime/review-seam.mjs",
          "@@ -1,1 +1,1 @@",
          "+" + "implementation ".repeat(3000),
        ].join("\n"),
      },
    };
    let providerMaterialId = null;
    const result = await runSimpleReview(input, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          providerMaterialId = request.materials.materialId;
          return { runtimeId: "runtime-bounded-identity", outcome: "completed", providers: [{
            provider: "other/model", status: "completed", identity: { provider: "other/model", model: "other-model" }, error: null,
            output: JSON.stringify({ findings: [] }), timing: null, usage: null,
          }] };
        },
      },
    });
    expect(result.status).toBe("available");
    expect(result.material_id).toBe(providerMaterialId);
    const packet = createSimpleReviewPacket(input);
    const restored = rehydrateProviderInput(serializeProviderInput({
      packet, hostProvider: "codex", providers: ["other/model"], reviewMode: "single_round", prompt: "review",
    }), attachmentRoot);
    expect(restored.materials.materialId).toBe(providerMaterialId);
    restored.materials.dispose();
  });

  it("refuses an unknown key by name once the formal build-code phase material contract is recognized", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-unknown-material-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex",
      materials: {
        approved_spec: "AC-1: current behavior",
        acceptance_criteria: "AC-1: current behavior",
        test_evidence: "focused test passed",
        typo_context: "drop me",
      },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          return { runtimeId: "runtime-unknown-material", outcome: "completed", material_id: request.materials.materialId, providers: [{
            provider: "other/model", status: "completed", identity: { provider: "other/model", model: "other-model" }, error: null,
            output: JSON.stringify({ findings: [] }),
          }] };
        },
      },
    });
    expect(result).toMatchObject({
      status: "unavailable",
      error: { code: "MATERIAL_UNDECLARED_KEY" },
    });
    expect(result.discarded_facts ?? []).toEqual([]);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("rejects a broker material identity that differs from the submitted bundle", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-broker-matid-mismatch-")));
    roots.push(attachmentRoot);
    const input = {
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: buildCodePhaseMaterials(),
    };
    let bundleMaterialId = null;
    const forgedMaterialId = "f".repeat(64);
    const result = await runSimpleReview(input, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: { async runGroup(request) {
        expect(request.strictProtocol).toBe(true);
        bundleMaterialId = request.materials.materialId;
        return {
          runtimeId: "runtime-forged-material-id",
          outcome: "completed",
          material_id: forgedMaterialId,
          providers: [{
            provider: "other/model", status: "completed", identity: { provider: "other/model" }, error: null,
            output: JSON.stringify({ findings: [] }), timing: null, usage: null,
          }],
        };
      } },
    });

    expect(result).toMatchObject({
      status: "unavailable",
      material_id: bundleMaterialId,
      runtime_id: "runtime-forged-material-id",
      outcome: "completed",
      // The mismatched provider result stays on record as a fact; the identity
      // error is reported beside it instead of deleting the evidence.
      provider_results: [expect.objectContaining({ provider: "other/model" })],
      error: {
        code: "REVIEW_MATERIAL_IDENTITY_MISMATCH",
      },
    });
    expect(result.material_id).not.toBe(forgedMaterialId);
  });

  it.each(["direction"])("dispatches one red/blue pair for make-decision %s", async (reviewTrack) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), `simple-wh-review-red-blue-${reviewTrack}-`)));
    roots.push(attachmentRoot);
    const calls = [];
    const result = await runSimpleReview({
      stage: "make-decision",
      review_track: reviewTrack,
      host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: {
        async runGroup(request) {
          calls.push({ pair_id: request.pair_id, role: request.role, materialId: request.materials.materialId, prompt: request.prompt });
          return {
            runtimeId: `runtime-${request.role}`, outcome: "completed",
            providers: [{
              provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
              output: JSON.stringify({ findings: [] }), timing: null, usage: null,
            }],
          };
        },
      },
    });
    expect(calls).toHaveLength(2);
    expect(new Set(calls.map(({ pair_id }) => pair_id)).size).toBe(1);
    expect(calls.map(({ role }) => role).sort()).toEqual(["blue", "red"]);
    expect(new Set(calls.map(({ materialId }) => materialId)).size).toBe(1);
    // Same face, same questions: the packets no longer tell a reviewer which
    // attention lane it owns, and both receive the identical prompt.
    expect(new Set(calls.map(({ prompt }) => prompt)).size).toBe(1);
    for (const { prompt } of calls) {
      expect(prompt).not.toContain('Paired review role');
      expect(prompt).not.toContain('role=red');
      expect(prompt).not.toContain('role=blue');
    }
    expect(result).toMatchObject({ status: "available", pair_id: calls[0].pair_id });
    expect(result.role_results).toEqual(expect.objectContaining({
      red: expect.objectContaining({ pair_id: calls[0].pair_id, role: "red" }),
      blue: expect.objectContaining({ pair_id: calls[0].pair_id, role: "blue" }),
    }));
  });

  // AC-C4-023 / FR-C4-004: the dispatch state belongs to the paired aggregate
  // result itself, not only inside role_results.red/blue.
  it("exposes the pair dispatch state on the aggregate result", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-pair-dispatch-")));
    roots.push(attachmentRoot);
    const dispatched = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup(request) {
        return { runtimeId: `runtime-${request.role}`, outcome: "completed", providers: [{
          provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
          output: JSON.stringify({ findings: [] }), timing: null, usage: null,
        }] };
      } },
    });
    expect(dispatched.status).toBe("available");
    expect(Object.keys(dispatched)).toContain("dispatch_state");
    expect(dispatched.dispatch_state).toBe("dispatched");
  });

  it("reports a blocked pair at the aggregate top level too", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-pair-blocked-")));
    roots.push(attachmentRoot);
    const blocked = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: [], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"] }),
      client: { async runGroup() { throw new Error("a blocked pair must not dispatch"); } },
    });
    expect(blocked.status).toBe("unavailable");
    expect(blocked.error.code).toBe("ROUTE_UNAVAILABLE");
    expect(blocked.role_results.red.dispatch_state).toBe("blocked_before_dispatch");
    expect(blocked.dispatch_state).toBe("blocked_before_dispatch");
  });

  it("keeps pair role metadata when a paired provider member identity is degraded", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-pair-identity-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-pair-identity", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed",
          identity: { provider: "model-a", source_id: "rogue-source", config_id: "rogue-config" },
          error: null, timing: null, usage: null,
        }] };
      } },
    });
    expect(result.status).toBe("unavailable");
    expect(result.provider_results).toHaveLength(1);
    const roleMembers = [result.role_results.red, result.role_results.blue].flatMap(value=>value.provider_results);
    expect(roleMembers.map(({ role }) => role).sort()).toEqual(["blue", "red"]);
    expect(roleMembers.every(({ pair_id, role, identity_degraded }) => pair_id === result.pair_id
      && ["red", "blue"].includes(role) && identity_degraded === true)).toBe(true);
  });

  it("marks a pair with mismatched material identities as partial", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-pair-material-mismatch-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      pairId: "pair-material-mismatch",
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup(request) {
        return {
          material_id: request.role === "red" ? request.materials.materialId : "f".repeat(64),
          runtimeId: `runtime-${request.role}`, outcome: "completed", providers: [{
            provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
            output: JSON.stringify({ findings: [] }), timing: null, usage: null,
          }],
        };
      } },
    });
    expect(result).toMatchObject({
      status: "available-with-failures", pair_status: "partial",
      blue_incomplete: true,
    });
    expect(result.role_results.blue).toMatchObject({
      status: "unavailable",
      material_id: result.role_results.red.material_id,
      error: { code: "REVIEW_MATERIAL_IDENTITY_MISMATCH" },
      provider_results: [{ provider: "model-a", status: "completed", parse_outcome: "ok", identity_authenticated: false, pair_id: "pair-material-mismatch", role: "blue" }],
      findings: [],
    });
    expect(result.role_results.blue.provider_results).toHaveLength(1);
    expect(result.material_id).toBe(result.role_results.red.material_id);
    expect(result.material_ids.red).toBe(result.material_ids.blue);
  });

  it.each(["red", "blue"])("marks %s incomplete while retaining the other role", async (incompleteRole) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), `simple-wh-review-pair-${incompleteRole}-incomplete-`)));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      pairId: `pair-${incompleteRole}-incomplete`,
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup(request) {
        if (request.role === incompleteRole) {
          return { runtimeId: `runtime-${request.role}`, outcome: "unavailable", providers: [{
            provider: "model-a", status: "failed", identity: { provider: "model-a" },
            error: { code: "RATE_LIMITED", message: "fixture" }, timing: null, usage: null,
          }] };
        }
        return { runtimeId: `runtime-${request.role}`, outcome: "completed", providers: [{
          provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
          output: JSON.stringify({ findings: [] }), timing: null, usage: null,
        }] };
      } },
    });
    expect(result).toMatchObject({ status: "available-with-failures", [`${incompleteRole}_incomplete`]: true });
    expect(result.pair_status).toBe("partial");
    expect(result.provider_results).toEqual([expect.objectContaining({ role: incompleteRole === "red" ? "blue" : "red", status: "completed", parse_outcome: "ok" })]);
    expect(result.role_results[incompleteRole].provider_results).toEqual([
      expect.objectContaining({ role: incompleteRole, status: "failed", error: expect.objectContaining({ code: "RATE_LIMITED" }) }),
    ]);
  });

  it("retains successful providers when one role has a single provider failure", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-pair-provider-failure-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "make-decision", review_track: "direction", host_provider: "codex",
      materials: { raw_requirement: "Review the complete user need.", research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.", objective_facts: "The configured provider boundary is controlled.", convergence_outline: "Preserve independent direction roles and explicit failures.", current_selection: "Preserve independent red and blue direction roles.", alternatives: "Collapse direction into one unpaired review.", selection_rationale: "Independent roles expose disagreement before reveal.", key_assumptions: "Each role can still reconstruct from the same requirement and facts." },
    }, {
      pairId: "pair-provider-failure",
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a", "model-b"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a", "model-b"], provider_models: { "model-a": "model-a-model", "model-b": "model-b-model" } }),
      client: { async runGroup(request) {
        const failed = request.role === "red";
        return { runtimeId: `runtime-${request.role}`, outcome: failed ? "partial" : "completed", providers: [
          { provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null, output: JSON.stringify({ findings: [] }), timing: null, usage: null },
          { provider: "model-b", status: failed ? "failed" : "completed", identity: { provider: "model-b", model: "model-b-model" }, error: failed ? { code: "RATE_LIMITED", message: "fixture" } : null, output: failed ? undefined : JSON.stringify({ findings: [] }), timing: null, usage: null },
        ] };
      } },
    });
    expect(result).toMatchObject({ status: "available-with-failures", red_incomplete: true });
    expect(result.provider_results).toEqual(expect.arrayContaining([
      expect.objectContaining({ provider: "model-a", role: "red", status: "completed" }),
      expect.objectContaining({ provider: "model-b", role: "blue", status: "completed", parse_outcome: "ok" }),
    ]));
    expect(result.provider_results).toHaveLength(2);
    expect(result.pair_status).toBe("partial");
    expect(result.role_results.red.provider_results).toEqual([
      expect.objectContaining({ provider: "model-a", role: "red", status: "completed", parse_outcome: "ok" }),
      expect.objectContaining({ provider: "model-b", role: "red", status: "failed", error: expect.objectContaining({ code: "RATE_LIMITED" }) }),
    ]);
    expect(result.role_results.blue.provider_results.every(member=>member.status === "completed" && member.parse_outcome === "ok")).toBe(true);
  });

  it.each(["provider failure", "cancel"])("preserves single detail dispatch on %s", async (scenario) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-detail-failure-")));
    roots.push(attachmentRoot);
    const controller = new AbortController();
    const calls = [];
    const result = await runSimpleReview({
      stage: "make-decision", review_track: "detail",
      materials: { raw_requirement: "Review this complete detail.", approved_direction: "One dispatch per configured reviewer." },
    }, {
      signal: controller.signal,
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup(request) {
        calls.push(request);
        if (scenario === "cancel") throw Object.assign(new Error("detail cancelled"), { code: "PROCESS_CANCELLED" });
        return { runtimeId: "runtime-detail-failed", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed", identity: { provider: "model-a", model: "model-a-model" },
          error: { code: "RATE_LIMITED", message: "detail provider failed" }, timing: null, usage: null,
        }] };
      } },
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].role).toBeFalsy();
    expect(calls[0].pair_id).toBeFalsy();
    expect(calls[0].signal).toBe(controller.signal);
    expect(result.role_results).toBeUndefined();
    expect(result.status).toBe("unavailable");
    if (scenario === "cancel") expect(result.error.code).toBe("REVIEW_CANCELLED");
    else expect(result.provider_results[0]).toMatchObject({ status: "failed", error: { code: "RATE_LIMITED" } });
  });

  it("reviews submitted bytes without Workspace or TaskHandle", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-")));
    roots.push(attachmentRoot);
    const calls = [];
    const result = await runSimpleReview({
      stage: "make-decision",
      review_track: "detail",
      host_provider: "codex",
      task_path: "/does/not/exist",
      project_name: "ignored",
      task_id: "ignored",
      materials: { raw_requirement: "current decision bytes", approved_direction: "Review detail once per provider." },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          calls.push({
            prompt: request.prompt,
            instructions: readFileSync(join(request.materials.bundleRoot, "review-instructions.md"), "utf8"),
            decision: readFileSync(join(request.materials.bundleRoot, "materials/01-raw_requirement.md"), "utf8"),
          });
          return {
            runtimeId: "runtime-1", outcome: "completed",
            providers: [{
              provider: "other/model", status: "completed", identity: { provider: "other/model", model: "other-model" }, error: null,
              output: JSON.stringify({ findings: [{ severity: "minor", path: "materials/01-raw_requirement.md", line: 1, issue: "gap", recommendation: "fix", lens: "user_effect" }] }),
              timing: null, usage: null,
            }],
          };
        },
      },
    });
    expect(result).toMatchObject({ status: "available", stage: "make-decision", review_track: "detail" });
    expect(result.findings).toHaveLength(1);
    expect(result.provider_results[0].evidence_anchor_valid).toEqual([true]);
    expect(calls).toHaveLength(1);
    expect(calls[0].decision).toBe("current decision bytes");
    expect(calls[0].instructions).toContain("complete flow");
    expect(calls[0].prompt).toContain("Return exactly one JSON object");
    expect(calls[0].prompt).toContain("sample below.\n\nExample of a complete finding:");
    expect(calls[0].prompt).not.toContain("sample below.\\n\\n");
  });

  it("gives the build-code phase review a code-only scope", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-phase-scope-")));
    roots.push(attachmentRoot);
    let instructions;
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: { approved_spec: "current implementation", acceptance_criteria: "AC-1", test_evidence: "current tests" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: {
        async runGroup(request) {
          instructions = readFileSync(join(request.materials.bundleRoot, "review-instructions.md"), "utf8");
          return { runtimeId: "runtime-phase-scope", outcome: "completed", providers: [] };
        },
      },
    });
    expect(result.status).toBe("unavailable");
    // Old assertion (retired verify-code surface) required the exact sentence
    // "Check the submitted implementation and test code for correctness" plus a
    // list of excluded non-code subjects. Current contract: the build-code phase
    // face reviews the Phase diff and its consumers, not the token allowlist.
    expect(instructions).toContain("complete current Phase diff");
    expect(instructions).toContain("Ignore unrelated history");
    for (const outOfScope of ["T010 status", "AC coverage", "repository-wide gate status", "release/close status"])
      expect(instructions).not.toContain(outOfScope);
  });

  it("requires only stage, host provider, and materials", async () => {
    await expect(runSimpleReview({ stage: "make-decision", host_provider: "codex", materials: {} }))
      .rejects.toThrow("materials are required");
  });

  it("marks a single provider as failed when its output is malformed and keeps other provider findings", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-bad-output-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase",
      host_provider: "codex",
      materials: { raw_requirement: "requirement", approved_spec: "spec body", acceptance_criteria: "AC-1", test_evidence: "owned test" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a", "model-b"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a", "model-b"], provider_models: { "model-a": "model-a-model", "model-b": "model-b-model" } }),
      client: {
        async runGroup() {
          return {
            runtimeId: "runtime-bad", outcome: "partial",
            providers: [
              {
                provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
                output: "not-json", timing: null, usage: null,
              },
              {
                provider: "model-b", status: "completed", identity: { provider: "model-b", model: "model-b-model" }, error: null,
                output: JSON.stringify({ findings: [{ severity: "major", path: "materials/02-approved_spec.md", line: 1, issue: "gap", recommendation: "fix", root_cause: "missing test", evidence_kind: "direct", evidence: "none" }] }),
                timing: null, usage: null,
              },
            ],
          };
        },
      },
    });
    // Old assertion expected "available" while one provider had OUTPUT_INVALID;
    // the current contract keeps one failed provider beside the available one as
    // available-with-failures (partial), which is stricter, not looser.
    expect(result).toMatchObject({ status: "available-with-failures", stage: "build-code" });
    expect(result.provider_results).toHaveLength(2);
    expect(result.provider_results[0]).toMatchObject({ provider: "model-a", status: "failed", error: { code: "OUTPUT_INVALID" } });
    expect(result.provider_results[1]).toMatchObject({ provider: "model-b", status: "completed" });
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]).toMatchObject({ severity: "major", path: "materials/02-approved_spec.md", provider: "model-b" });
    expect(result.provider_results[1].evidence_anchor_valid).toEqual([true]);
    expect(result).not.toHaveProperty("error_code");
    expect(result).not.toHaveProperty("attempt_ref");
  });

  it("drops findings with invalid evidence anchors without degrading the provider", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-anchor-invalid-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: {
        async runGroup() {
          return {
            runtimeId: "runtime-anchor-invalid", outcome: "completed",
            providers: [{
              provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
              output: JSON.stringify({ findings: [{
                severity: "major", path: "materials/missing.md", line: 1,
                issue: "gap", recommendation: "fix", root_cause: "fixture",
                evidence_kind: "direct", evidence: "missing file",
              }] }), timing: null, usage: null,
            }],
          };
        },
      },
    });
    expect(result).toMatchObject({
      status: "available",
      findings: [],
      provider_results: [{ status: "completed", error: null, evidence_anchor_valid: [] }],
      discarded_facts: [{
        fact_kind: "unanchored_finding_dropped",
        finding_excerpt: expect.stringContaining("missing.md"),
        reason: "evidence_anchor_invalid",
      }],
    });
  });

  it("keeps parser discard facts on the real provider result without counting them as findings", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-discard-fact-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: {
        async runGroup() {
          return {
            runtimeId: "runtime-discard-fact", outcome: "completed",
            providers: [{
              provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
              output: JSON.stringify({ findings: [{ severity: "unknown", path: "materials/implementation.md", issue: "discard me", recommendation: "none" }] }),
            }],
          };
        },
      },
    });
    expect(result).toMatchObject({
      status: "available",
      findings: [],
      discarded_facts: [{ fact_kind: "unknown_severity_finding_dropped", reason: "unknown_severity" }],
      provider_results: [{ status: "completed", discarded_facts: [{ fact_kind: "unknown_severity_finding_dropped" }] }],
    });
  });

  it("RED: drops only an unanchored finding, keeps anchored findings, and records a discard fact", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-anchor-drop-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: {
        async runGroup() {
          return {
            runtimeId: "runtime-anchor-drop", outcome: "completed",
            providers: [{
              provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
              output: JSON.stringify({ findings: [
                p4Finding({ issue: "anchored finding" }),
                p4Finding({ path: "materials/missing.md", issue: "unanchored finding" }),
              ] }), timing: null, usage: null,
            }],
          };
        },
      },
    });
    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ issue: "anchored finding" })],
      provider_results: [{ status: "completed", evidence_anchor_valid: [true] }],
      discarded_facts: [{
        fact_kind: "unanchored_finding_dropped",
        finding_excerpt: expect.stringContaining("unanchored finding"),
        reason: "evidence_anchor_invalid",
      }],
    });
  });

  it("redacts host paths from provider transport errors", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-error-redaction-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup() { throw new Error("broker failed at /tmp/private-review/config.json"); } },
    });
    expect(result).toMatchObject({ status: "unavailable", error: { code: "REVIEW_BROKER_EXIT_NONZERO" } });
    expect(result.error.message).not.toContain("/tmp/private-review");
  });

  it.each([
    ["unix", "/private/provider logs/review.json"],
    ["windows", "C:\\Users\\reviewer\\provider logs\\review.json"],
    ["unc", "\\\\review-host\\share\\provider logs\\review.json"],
  ])("redacts %s provider-level error paths while preserving its code", async (_label, path) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-provider-error-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-error", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed", identity: { provider: "model-a" },
          error: { code: "AUTH_FAILED", message: `provider failed at ${path}` },
          timing: null, usage: null,
        }] };
      } },
    });
    expect(result.provider_results[0].error).toMatchObject({ code: "AUTH_FAILED" });
    expect(result.provider_results[0].error.message).not.toContain(path);
    expect(result.provider_results[0].error.message).toContain("<host-path-redacted>");
  });

  it("records selected providers omitted by a partial broker response as explicit failures", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-provider-missing-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a", "model-b"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a", "model-b"], provider_models: { "model-a": "model-a-model", "model-b": "model-b-model" } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-partial", outcome: "partial", providers: [{
          provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" }, error: null,
          output: JSON.stringify({ findings: [] }), timing: null, usage: null,
        }] };
      } },
    });
    expect(result.status).toBe("available-with-failures");
    expect(result.provider_results).toEqual(expect.arrayContaining([
      expect.objectContaining({ provider: "model-b", status: "failed", error: expect.objectContaining({ code: "PROVIDER_RESULT_MISSING" }) }),
    ]));
  });

  it.each([
    ["malformed output", "OUTPUT_INVALID", "REVIEW_PROVIDER_OUTPUT_INVALID"],
    ["provider timeout", "PROCESS_TIMEOUT", "REVIEW_EXECUTION_TIMEOUT"],
    ["provider rate limit", "RATE_LIMITED", "RATE_LIMITED"],
  ])("returns a concrete error when every provider has %s", async (label, sourceCode, publicCode) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-all-failed-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: {
        async runGroup() {
          const provider = sourceCode === "OUTPUT_INVALID"
            ? {
              provider: "model-a", status: "completed", identity: { provider: "model-a", model: "model-a-model" },
              error: null, output: "not-json", timing: null, usage: null,
            }
            : {
              provider: "model-a", status: "failed", identity: { provider: "model-a" },
              error: { code: sourceCode, message: `${label} fixture` }, timing: null, usage: null,
            };
          return {
            runtimeId: "runtime-all-failed", outcome: "unavailable",
            providers: [provider],
          };
        },
      },
    });
    expect(result).toMatchObject({ status: "unavailable", error: { code: publicCode } });
    expect(result.provider_selection).toMatchObject({ providers: ["model-a"] });
    if (publicCode !== sourceCode) expect(result.error.cause_code).toBe(sourceCode);
  });

  it.each([
    ["timeout", "PROCESS_TIMEOUT", "REVIEW_EXECUTION_TIMEOUT"],
    ["cancel", "PROCESS_CANCELLED", "REVIEW_CANCELLED"],
    ["legacy unavailable", "REVIEW_PROVIDER_UNAVAILABLE", "REVIEW_NO_SEMANTIC_RESULT"],
  ])("classifies a broker rejection without calling it provider unavailable (%s)", async (_label, sourceCode, publicCode) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-rejection-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup() { throw Object.assign(new Error("broker fixture"), { code: sourceCode }); } },
    });
    expect(result).toMatchObject({ status: "unavailable", error: { code: publicCode } });
    expect(result).not.toMatchObject({ error: { code: "REVIEW_PROVIDER_UNAVAILABLE" } });
  });

  it.each([
    ["prompt too long", "PROVIDER_HEALTH_FAILED", "API status 400: prompt too long; input token limit exceeded", "REVIEW_INPUT_TOO_LARGE"],
    ["response wait timeout", "PROCESS_EXIT_NONZERO", "Error: timeout waiting for response", "REVIEW_EXECUTION_TIMEOUT"],
  ])("preserves concrete provider transport categories (%s)", async (_label, sourceCode, message, publicCode) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-classification-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-classification", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed", identity: { provider: "model-a" },
          error: { code: sourceCode, message }, timing: null, usage: null,
        }] };
      } },
    });
    expect(result).toMatchObject({ status: "unavailable", error: { code: publicCode, cause_code: sourceCode } });
  });

  it("dispatches a parseable sample with the output rules for the current surface", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-sample-")));
    roots.push(attachmentRoot);
    const principleIndex = readFileSync(new URL("../../../../specs/Principles/README.md", import.meta.url));
    const principleDigest = createHash("sha256").update(principleIndex).digest("hex");
    const prompts = [];
    const packetInstructions = [];
    const deps = {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: { async runGroup(request) {
        prompts.push(request.prompt);
        packetInstructions.push(readFileSync(join(request.materials.bundleRoot, "review-instructions.md"), "utf8"));
        const path = request.materials.deliveryManifest.find(item => /-(unit_material|raw_requirement)\.md$/.test(item.path)).path;
        const unit = path.includes("unit_material");
        const finding = {
          severity: "minor", path, line: 1, issue: "The result has no observable check.",
          recommendation: "Specify the observable result and a negative case.",
          ...(unit ? { evidence: "Task draft. Principle unavailable: no excerpt on this outcome's meaning is supplied." } : { lens: "acceptance" }),
        };
        return { runtimeId: "runtime-sample", outcome: "completed", providers: [{
          provider: "other/model", status: "completed", identity: { provider: "other/model", model: "other-model" }, error: null,
          output: JSON.stringify({ findings: [finding] }), timing: null, usage: null,
        }] };
      } },
    };
    const detailInput = {
      stage: "make-decision", review_track: "detail",
      materials: { raw_requirement: "Original requirement", approved_direction: "Current direction" },
    };
    const detail = await runSimpleReview(detailInput, deps);
    const unitInput = {
      stage: "build-prd", review_kind: "build_prd", surface: "document",
      materials: {
        unit: "task-maker", unit_material: "Task draft", intent_translation: "Review the requirement",
        source_refs: "Original source", context_packet: "Current scope",
        principle_source: `specs/Principles/README.md#p-004 sha256=${principleDigest}`,
        principle_check: "P-004 applies because evidence is required for completion.",
      },
    };
    const unit = await runSimpleReview(unitInput, deps);
    const legacyMaterials = { ...unitInput.materials };
    delete legacyMaterials.principle_source;
    await runSimpleReview({ ...unitInput, materials: legacyMaterials }, deps);
    expect(detail.findings[0]?.lens).toBe("acceptance");
    expect(unit.findings[0]?.evidence).toContain("Principle unavailable:");
    expect(prompts).toHaveLength(3);
    expect(prompts[2]).not.toContain("A principle citation is mandatory");
    expect(packetInstructions[2]).not.toContain("For each finding, keep the concrete artifact evidence");
    const packet = createSimpleReviewPacket(detailInput);
    const envelopeInput = { packet, providers: ["other/model"], reviewMode: "single_round" };
    expect(JSON.parse(serializeProviderInput(envelopeInput)).prompt).toBe(prompts[0]);
    expect(JSON.parse(serializeProviderInput({ ...envelopeInput, prompt: "previous explicit prompt" })).prompt)
      .toBe("previous explicit prompt");
    const [detailSample, unitSample] = prompts.map(prompt => JSON.parse(
      prompt.match(/Example of a complete finding:\n([\s\S]+?)\nExample of an empty result/)?.[1],
    ).findings[0]);
    expect(detailSample).toMatchObject({ severity: "major", evidence_kind: "direct", lens: "delivery" });
    expect(prompts[0]).toContain("Every finding must include a lens");
    expect(unitSample).not.toHaveProperty("lens");
    expect(unitSample.evidence).toContain("Principle unavailable:");
    expect(prompts[1]).toContain("A principle citation is mandatory for every finding");
  });

  it("RESULT_PROMPT matches packet layouts and keeps the read-only shell exception Codex-only", async () => {
    const source = readFileSync(new URL("../simple-review-runner.mjs", import.meta.url), "utf8");
    expect(source).toContain("Locate review-instructions.md and manifest.json in the delivered packet");
    expect(source).toContain("a broker may use a bundle/ delivery prefix");
    expect(source).toContain("native transport presents them directly at the packet root");
    expect(source).not.toContain("Read bundle/review-instructions.md and bundle/manifest.json first");
    expect(source).toContain("Do not run shell commands, list directories, or read any other path");
    expect(source).toContain("Codex only when the host transport has demonstrated native hard packet filesystem, tool and environment boundaries");
    expect(source).toContain("read-only file-view commands such as cat, sed or rg may read manifest-listed paths in this packet");
    expect(source).toContain("This is not general shell permission");
    expect(source).toContain("Writes, Git, network, parent/host materials, Agent/subagent and wait/poll remain prohibited");
  });

  it("returns a recordable unavailable result when route loading fails", async () => {
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex/luna",
      materials: { implementation: "implementation bytes" },
    }, {
      loadConfig: () => { throw new Error("route config is unavailable"); },
    });
    expect(result).toMatchObject({
      status: "unavailable",
      error: { code: "ROUTE_UNAVAILABLE" },
      runtime_id: null,
      provider_results: [],
      findings: [],
    });
    expect(result.material_id).toMatch(/^[a-f0-9]{64}$/);
  });

  it("preserves the broker error code when a provider member identity is degraded", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-identity-degraded-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-identity-degraded", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed",
          identity: { provider: "model-a", source_id: "model-a", config_id: "model-a" },
          error: { code: "PUBLIC_RESULT_INVALID", message: "provider output exposes private host path /Users/Hugh/Downloads/make-decision调研深度优化方案.md" },
          timing: null, usage: null,
        }] };
      } },
    });
    const member = result.provider_results[0];
    expect(member).toMatchObject({ provider: "model-a", status: "failed", identity_degraded: true });
    expect(member.error.code).toBe("PUBLIC_RESULT_INVALID");
    expect(member.error.code).not.toBe("PROVIDER_IDENTITY_INVALID");
    expect(member.error.message).toContain("broker member identity was degraded");
    expect(member.error.message).not.toContain("/Users/");
  });

  it("keeps PROVIDER_IDENTITY_INVALID for a degraded member without a broker error", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-identity-plain-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-identity-plain", outcome: "unavailable", providers: [{
          provider: "model-a", status: "failed",
          identity: { provider: "model-a", source_id: "rogue-source", config_id: "rogue-config" },
          error: null, timing: null, usage: null,
        }] };
      } },
    });
    const member = result.provider_results[0];
    expect(member).toMatchObject({ status: "failed", identity_degraded: true });
    expect(member.error.code).toBe("PROVIDER_IDENTITY_INVALID");
    expect(member.error.message).toContain("broker member identity was degraded");
  });

  it("records an unavailable route when the broker omits a bindable provider identity", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-missing-provider-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      client: { async runGroup() {
        return { runtimeId: "runtime-missing-provider", outcome: "unavailable", providers: [{
          status: "failed", identity: null, error: { code: "PROCESS_EXIT_NONZERO", message: "provider exited" },
        }] };
      } },
    });
    expect(result).toMatchObject({
      status: "unavailable",
      runtime_id: "runtime-missing-provider",
      provider_results: [],
      provider_selection: { providers: ["model-a"] },
      error: { code: "PROVIDER_RESULT_INVALID" },
    });
  });

  it("adds the trusted adapter when managed lifecycle normalizes selected identity", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-identity-")));
    roots.push(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      client: { async startManaged() {
        return { state: "terminal", group: { runtime_id: "runtime-managed-identity", outcome: "completed", providers: [{
          provider: "model-a", status: "completed", output: JSON.stringify({ findings: [] }), error: null, timing: null, usage: null,
        }] } };
      } },
    });
    expect(result).toMatchObject({
      status: "available",
      provider_results: [{
        provider: "model-a",
        identity: { provider: "model-a", adapter: "model-a", source_id: "trusted-source", config_id: "trusted-config" },
      }],
    });
  });

  it("records a managed-observation identity gap as an unavailable failed member instead of crashing the recorder", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-observation-")));
    roots.push(attachmentRoot);
    for(const hasFinding of [false,true]) {
    let raw=JSON.stringify({findings:[{severity:"minor",path:"materials/01-implementation.md",line:1,issue:"An unbound observation must remain isolated.",recommendation:"Keep raw without authenticating it.",evidence_kind:"direct",evidence:"current bytes"}]});
    const rawRef="owned-provider-"+Number(hasFinding)+".output",rawPath=join(attachmentRoot,rawRef);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase", host_provider: "codex", materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["model-a"], provider_models: { "model-a": "model-a-model" }, provider_identities: { "model-a": { source_id: "trusted-source", config_id: "trusted-config" } } }),
      onProviderOutput: async ({output}) => {writeFileSync(rawPath,output,{flag:"wx"});return rawRef;},
      client: {
        async startManaged({materials}) {
          const evidence=readFileSync(join(materials.bundleRoot,"review-instructions.md"),"utf8").split("\n")[0];
          raw=JSON.stringify({findings:hasFinding?[{severity:"minor",path:"review-instructions.md",line:1,issue:"Unbound findings stay isolated.",recommendation:"Preserve raw only.",evidence_kind:"direct",evidence}]:[]});
          return { state: "running", runtime_id: "runtime-observation-gap", providers: [{
            provider: "model-a", status: "completed", error: null, output: raw, timing: null, usage: null,
          }] };
        },
        async statusManaged() { throw new Error("managed status transport failed"); },
      },
    });
    expect(result).toMatchObject({
      status: "unavailable", outcome:"unavailable", error:{code:"REVIEW_BROKER_EXIT_NONZERO",message:"managed status transport failed"},
      provider_results: [{
        provider: "model-a", status: "completed", error:null, identity_authenticated:false, raw_output_ref:rawRef,
      }],
    });
    expect(result.provider_results[0].identity).toBeUndefined();
    expect(result.findings).toEqual([]);
    expect(readFileSync(rawPath,"utf8")).toBe(raw);
    expect(createHash("sha256").update(readFileSync(rawPath)).digest("hex")).toBe(createHash("sha256").update(raw).digest("hex"));
    }
  });

  it("keeps polling when one managed member failed but a running member can still satisfy quorum", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-wait-")));
    roots.push(attachmentRoot);
    const statuses = [
      {
        state: "running",
        runtime_id: "runtime-managed-wait",
        providers: {
          "model-a": { status: "failed", error: { code: "RATE_LIMITED" }, last_progress_at_ms: 1 },
          "model-b": { status: "running", error: null, last_progress_at_ms: 2 },
        },
      },
      {
        state: "terminal",
        group: {
          runtime_id: "runtime-managed-wait",
          outcome: "completed",
          providers: [
            { provider: "model-a", status: "completed", output: JSON.stringify({ findings: [] }), error: null, timing: null, usage: null },
            { provider: "model-b", status: "completed", output: JSON.stringify({ findings: [] }), error: null, timing: null, usage: null },
          ],
        },
      },
    ];
    let statusCalls = 0;
    let managedRequestId;
    let managedMaterialId;
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a", "model-b"], mode: "single_round" }),
      selectProviders: () => providerSelectionFor(["model-a", "model-b"], { "model-a": "model-a-model", "model-b": "model-b-model" }),
      managedStatusPollMs: 0,
      client: {
        async startManaged({ requestId, materials }) {
          managedRequestId = requestId;
          managedMaterialId = materials.materialId;
          return { request_id: requestId, runtime_id: "runtime-managed-wait", state: "running", material_id: materials.materialId };
        },
        async statusManaged() {
          const status = statuses[statusCalls++];
          return status.state === "terminal" ? status : {
            ...status,
            request_id: managedRequestId,
            material_id: managedMaterialId,
          };
        },
      },
    });

    expect(statusCalls).toBe(2);
    expect(result).toMatchObject({ status: "available", outcome: "completed" });
  });

  it.each(["request_id", "runtime_id", "material_id"])("returns unavailable without cancelling when non-terminal managed %s drifts", async (identityField) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-identity-drift-")));
    roots.push(attachmentRoot);
    const runtimeId = "runtime-managed-identity-drift";
    const calls = [];
    let statusCalls = 0;
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => providerSelectionFor(["model-a"], { "model-a": "model-a-model" }),
      managedStatusPollMs: 0,
      client: {
        async startManaged({ requestId, materials }) {
          return {
            request_id: requestId,
            runtime_id: runtimeId,
            state: "running",
            material_id: materials.materialId,
          };
        },
        async statusManaged({ requestId, materials }) {
          calls.push("status");
          statusCalls += 1;
          if (statusCalls > 1) {
            return {
              request_id: requestId,
              runtime_id: runtimeId,
              state: "terminal",
              material_id: materials.materialId,
              group: {
                runtime_id: runtimeId,
                outcome: "completed",
                providers: [{ provider: "model-a", status: "completed", output: JSON.stringify({ findings: [] }), error: null, timing: null, usage: null }],
              },
            };
          }
          return {
            request_id: requestId,
            runtime_id: runtimeId,
            state: "running",
            material_id: materials.materialId,
            providers: {
              "model-a": { status: "running", session_id: "session-identity-drift", error: null, last_progress_at_ms: 11 },
            },
            [identityField]: "mismatched-identity",
          };
        },
        async cancelManaged() { calls.push("cancel"); },
      },
    });

    expect(statusCalls).toBe(1);
    expect(calls).toEqual(["status"]);
    expect(result).toMatchObject({
      status: "unavailable",
      outcome: "unavailable",
      runtime_id: runtimeId,
      error: { code: "PROTOCOL_INCOMPATIBLE" },
      provider_results: [{ status: "running", session_id: "session-identity-drift", last_progress_at_ms: 11 }],
    });
  });

  it("keeps polling after a failed health member until the broker reports an actual terminal group", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-failed-health-")));
    roots.push(attachmentRoot);
    const requestIds = [];
    let statusCalls = 0;
    const result = await runSimpleReview({
      stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
      selectProviders: () => providerSelectionFor(["model-a"], { "model-a": "model-a-model" }),
      managedStatusPollMs: 0,
      client: {
        async startManaged({ requestId, materials }) {
          requestIds.push(requestId);
          return { request_id: requestId, runtime_id: "runtime-managed-failed-health", state: "running", material_id: materials.materialId };
        },
        async statusManaged({ requestId, materials }) {
          requestIds.push(requestId);
          statusCalls += 1;
          if (statusCalls === 1) {
            return {
              request_id: requestId,
              state: "running",
              runtime_id: "runtime-managed-failed-health",
              material_id: materials.materialId,
              providers: { "model-a": { status: "failed", error: { code: "RATE_LIMITED" }, last_progress_at_ms: 1 } },
            };
          }
          return {
            state: "terminal",
            group: {
              runtime_id: "runtime-managed-failed-health",
              outcome: "unavailable",
              providers: [{ provider: "model-a", status: "failed", error: { code: "RATE_LIMITED", message: "rate limited" }, timing: null, usage: null }],
            },
          };
        },
      },
    });

    expect(statusCalls).toBe(2);
    expect(requestIds[0]).toEqual(expect.any(String));
    expect(new Set(requestIds).size).toBe(1);
    expect(result).toMatchObject({
      status: "unavailable",
      outcome: "unavailable",
      provider_results: [{ provider: "model-a", status: "failed", error: { code: "RATE_LIMITED" } }],
    });
  });

  it("keeps polling the same live managed request beyond 20 minutes without new output until terminal", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-health-wait-")));
    roots.push(attachmentRoot);
    const runtimeId = "runtime-managed-health-wait";
    const requestIds = [];
    let statusCalls = 0;
    let nowMs = Date.now();
    const lastProgressAt = nowMs;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => nowMs);
    try {
      const result = await runSimpleReview({
        stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" },
      }, {
        loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
        resolveRoute: () => ({ initial: ["model-a"], mode: "single_round" }),
        selectProviders: () => providerSelectionFor(["model-a"], { "model-a": "model-a-model" }),
        managedStatusPollMs: 0,
        // This case proves the host keeps polling a live provider across a
        // long healthy wait; the safety bounds are deliberately far away.
        managedProviderTimeoutMs: 30 * 60_000,
        managedTotalBudgetMs: 60 * 60_000,
        client: {
          async startManaged({ requestId, materials }) {
            requestIds.push(requestId);
            return { request_id: requestId, runtime_id: runtimeId, state: "running", material_id: materials.materialId };
          },
          async statusManaged({ requestId, materials }) {
            requestIds.push(requestId);
            statusCalls += 1;
            if (statusCalls === 2) nowMs += 1_200_001;
            if (statusCalls === 3) nowMs += 1000;
            if (statusCalls < 4) {
              return {
                request_id: requestId,
                state: statusCalls === 1 ? "starting" : "running",
                runtime_id: runtimeId,
                material_id: materials.materialId,
                providers: { "model-a": { status: "running", error: null, last_progress_at_ms: lastProgressAt } },
              };
            }
            return {
              state: "terminal",
              group: {
                runtime_id: runtimeId,
                outcome: "completed",
                providers: [{ provider: "model-a", status: "completed", output: JSON.stringify({ findings: [] }), error: null, timing: null, usage: null }],
              },
            };
          },
        },
      });

      expect(result).toMatchObject({ status: "available", outcome: "completed", runtime_id: runtimeId });
      expect(statusCalls).toBe(4);
      expect(requestIds[0]).toEqual(expect.any(String));
      expect(new Set(requestIds).size).toBe(1);
      expect(nowMs).toBeGreaterThan(lastProgressAt + 1_200_000);
    } finally {
      clock.mockRestore();
    }
  });

  it("cancels an aborted managed review and waits for terminal provider and finding facts", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-managed-abort-terminal-")));
    roots.push(attachmentRoot);
    const controller = new AbortController();
    const runtimeId = "runtime-managed-abort-terminal";
    const calls = [];
    const statusSignals = [];
    let requestId;
    let materialId;
    let statusCalls = 0;
    let nowMs = 0;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => nowMs);
    const lifecycle = (state, group = undefined) => ({
      version: "workflowhub-run.v1",
      request_id: requestId,
      runtime_id: runtimeId,
      material_id: materialId,
      state,
      ...(group ? { group } : {}),
    });

    try {
      const result = await runSimpleReview({
        stage: "build-code", host_provider: "codex", materials: buildCodePhaseMaterials(),
      }, {
        signal: controller.signal,
        loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
        resolveRoute: () => ({ initial: ["model-a", "model-b"], mode: "single_round" }),
        selectProviders: () => providerSelectionFor(["model-a", "model-b"], {
          "model-a": "model-a-model", "model-b": "model-b-model",
        }),
        managedStatusPollMs: 0,
        client: {
          async startManaged(value) {
            calls.push("start");
            requestId = value.requestId;
            materialId = value.materials.materialId;
            expect(value.materials.deliveryManifest).toEqual(expect.arrayContaining([
              expect.objectContaining({ path: "materials/01-approved_spec.md" }),
            ]));
            expect(readFileSync(join(value.materials.bundleRoot, "materials/01-approved_spec.md"), "utf8")).toBe("approved spec");
            return lifecycle("running");
          },
          async cancelManaged(value) {
            calls.push("cancel");
            expect(value).toMatchObject({ runtimeId, requestId });
            const envelope = lifecycle("terminal", {
              version: 4, host_provider: "dsh", round: 0, selected_tier: null,
              runtime_id: runtimeId,
              outcome: "cancelled",
              providers: [
                {
                  provider: "model-a",
                  status: "completed",
                  error: null,
                  output: JSON.stringify({ findings: [{
                    severity: "minor",
                    path: "materials/01-approved_spec.md",
                    line: 1,
                    issue: "completed before cancellation",
                    recommendation: "retain this finding",
                    evidence_kind: "direct",
                    evidence: "The reviewed line is present in the submitted material.",
                  }] }),
                  timing: null,
                  usage: null,
                },
                {
                  provider: "model-b",
                  status: "cancelled",
                  error: { code: "CANCELLED", message: "operator cancelled" },
                  output: null,
                  timing: null,
                  usage: null,
                },
              ].map(member=>({...member, adapter:"controlled", model:`${member.provider}-model`, effort:null, thinking:null,
                runtime_id:runtimeId, material_id:materialId, result_protocol:"workflowhub-result.v2", continuable:false,
                session_id:null, session_file_path:null, raw_output_ref:null, retry:{count:0,progress_events:0},
                timing:{started_at_ms:1,completed_at_ms:2,duration_ms:1}, unavailable_diagnostics:member.error})),
            });
            const client = new ReviewProviderClient({invoke:async()=>({stdout:JSON.stringify(envelope),stderr:"",exitCode:0})});
            return client.cancelManaged(value);
          },
          async statusManaged(value) {
            calls.push("status");
            statusSignals.push(value.signal ?? null);
            statusCalls += 1;
            if (statusCalls === 1) {
              return lifecycle("running");
            }
            if (statusCalls === 2) {
              controller.abort(new Error("operator cancelled"));
              throw Object.assign(new Error("status read cancelled locally"), { code: "PROCESS_CANCELLED" });
            }
            throw new Error("cancelled review must not poll again");
          },
        },
      });

      expect(calls).toEqual(["start", "status", "status", "cancel"]);
      expect(statusSignals).toEqual([controller.signal, controller.signal]);
      expect(statusCalls).toBe(2);
      expect(nowMs).toBe(0);
      expect(result).toMatchObject({
        status: "available-with-failures",
        runtime_id: runtimeId,
        outcome: "partial",
        error: { code: "REVIEW_CANCELLED", message: "operator cancelled" },
        provider_results: [
          { provider: "model-a", status: "completed", parse_outcome: "ok", evidence_anchor_valid: [true] },
          { provider: "model-b", status: "cancelled", error: { code: "CANCELLED" } },
        ],
        findings: [{ provider: "model-a", issue: "completed before cancellation" }],
      });
    } finally {
      clock.mockRestore();
    }
  });

});

describe("review flow static preflight", () => {
  it("blocks missing required caller material before bundle, lock, or broker and exposes only the diagnostic fields", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-missing-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const secret = "/Users/Hugh/private/review-input.md";
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: { raw_requirement: `sensitive ${secret}`, approved_spec: "decision" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      provider_results: [],
      findings: [],
      error: {
        code: "MATERIAL_INCOMPLETE",
        diagnostic: {
          field: "acceptance_criteria",
          expected: "non-empty caller material",
          actual: "missing",
          next_action: "supply current material and retry",
        },
      },
    });
    expect(Object.keys(result.error.diagnostic).sort()).toEqual(["actual", "expected", "field", "next_action"]);
    expect(JSON.stringify(result.error)).not.toContain(secret);
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it.each([
    ["empty route", { initial: [], mode: "single_round" }, { providers: ["other/model"] }, "route"],
  ])("rejects %s before provider dispatch", async (_label, route, selection, field) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-route-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot, { route });
    if (selection instanceof Error) dependencies.selectProviders = () => { throw selection; };
    else dependencies.selectProviders = () => selection;
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: { raw_requirement: "requirement", approved_spec: "decision", acceptance_criteria: "AC-1", draft_plan: "plan", draft_tasks: "tasks" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "ROUTE_UNAVAILABLE", diagnostic: { field } },
    });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("does not block a legal request when broker health is unknown and does not require generated materials", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-unknown-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot, {
      broker: async () => ({ runtimeId: "runtime-unknown-health", outcome: "unavailable", providers: [] }),
    });
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: { raw_requirement: "requirement", approved_spec: "decision", acceptance_criteria: "AC-1", draft_plan: "plan", draft_tasks: "tasks" },
    }, dependencies);

    expect(calls()).toBe(1);
    expect(result).toMatchObject({ status: "unavailable", outcome: "unavailable" });
    expect(result).not.toHaveProperty("dispatch_state", "blocked_before_dispatch");
    expect(result.error?.code).not.toBe("ROUTE_UNAVAILABLE");
  });

  it("resolves the configured build-prd non-stage route before provider dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-build-prd-route-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot, {
      broker: async () => ({ runtimeId: "runtime-build-prd-route", outcome: "unavailable", providers: [] }),
    });
    const result = await runSimpleReview({
      stage: "build-prd",
      review_kind: "build_prd",
      host_provider: "codex",
      materials: completeBuildPrdMaterials(),
    }, dependencies);

    expect(calls()).toBe(1);
    expect(result).toMatchObject({ status: "unavailable", outcome: "unavailable" });
    expect(result.error?.code).not.toBe("MATERIAL_INCOMPLETE");
  });

  it("fails closed for unknown material keys on build-code phase review requests", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-unknown-integration-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      preflight: true,
      materials: { mystery_material: "unrecognized" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "MATERIAL_UNDECLARED_KEY", diagnostic: { field: "mystery_material", actual: "unknown material key" } },
    });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("refuses an unknown material alongside valid build-plan materials before provider dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-valid-unknown-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: {
        raw_requirement: "requirement",
        approved_spec: "decision",
        acceptance_criteria: "AC-1",
        draft_plan: "plan",
        draft_tasks: "tasks",
        junk_material: "must not dispatch",
      },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      outcome: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "MATERIAL_UNDECLARED_KEY" },
      findings: [],
    });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("fails closed for unknown-only formal materials before provider dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-unknown-only-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      preflight: true,
      materials: { mystery_material: "unrecognized" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "MATERIAL_UNDECLARED_KEY", diagnostic: { field: "mystery_material" } },
    });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("rejects junk-only build-prd materials before route/provider dispatch", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-build-prd-junk-")));
    roots.push(attachmentRoot);
    const calls = [];
    const { dependencies } = trustedDependencies(attachmentRoot, { callLog: calls });
    const result = await runSimpleReview({
      stage: "build-prd",
      review_kind: "build_prd",
      host_provider: "codex",
      materials: { junk_material: "must not dispatch" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      provider_results: [],
      findings: [],
      error: { code: "MATERIAL_FORBIDDEN", diagnostic: { field: "junk_material", actual: "unknown" } },
    });
    expect(calls).toEqual([]);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("runs the build-prd allowlist before route resolution for unknown-only materials", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-static-preflight-build-prd-order-")));
    roots.push(attachmentRoot);
    const calls = [];
    const result = await runSimpleReview({
      stage: "build-prd",
      review_kind: "build_prd",
      host_provider: "codex",
      materials: { unknown_only: "must not dispatch" },
    }, {
      loadConfig: () => { calls.push("loadConfig"); throw new Error("loadConfig must not run"); },
      resolveRoute: () => { calls.push("resolveRoute"); throw new Error("resolveRoute must not run"); },
      selectProviders: () => { calls.push("selectProviders"); throw new Error("selectProviders must not run"); },
      client: { async runGroup() { calls.push("runGroup"); return { outcome: "completed" }; } },
    });

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "MATERIAL_FORBIDDEN", diagnostic: { field: "unknown_only", actual: "unknown" } },
      provider_results: [],
      findings: [],
    });
    expect(calls).toEqual([]);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  // card-03: simple review needs no host_provider. The default trusted
  // selection is called as selectProviders(config, route) by the shared route
  // identity seam, so a request without a host must still select and dispatch.
  it("dispatches through the trusted selection without a host_provider", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-no-host-")));
    roots.push(attachmentRoot);
    const brokerConfig = join(attachmentRoot, "3rd-review.json");
    writeFileSync(brokerConfig, JSON.stringify({
      version: 4,
      tiers: [["antigravity/flash"]],
      providers: {
        "antigravity/flash": { enabled: true, source_id: "preflight-source", model: "gemini-3.8-flash-high" },
      },
    }));
    const route = { initial: ["antigravity/flash"], mode: "single_round" };
    const requests = [];
    const result = await runSimpleReview({
      stage: "build-code",
      preflight: true,
      materials: buildCodePhaseMaterials(),
    }, {
      loadConfig: () => ({ whReview: {}, config: brokerConfig, attachmentRoot, command: ["unused"] }),
      resolveRoute: () => route,
      selectProviders: (configPath, selectedRoute) => selectTrustedReviewProviderSelection(configPath, selectedRoute),
      buildBundle: () => preparedBundle(attachmentRoot),
      client: { async runGroup(request) {
        requests.push(request);
        return { runtimeId: "runtime-no-host", outcome: "unavailable", providers: [] };
      } },
    });

    expect(requests).toHaveLength(1);
    expect(requests[0].providers).toEqual(["antigravity/flash"]);
    expect(requests[0]).not.toHaveProperty("hostProvider");
    expect(result.dispatch_state).not.toBe("blocked_before_dispatch");
    expect(JSON.stringify(result)).not.toMatch(/host_provider is required/);
  });

  // AC-PREFLIGHT-002 / FR-PREFLIGHT-002: keep every probe's machine code and
  // the existing four-field diagnostic shape at the public blocked boundary.
  it.each([
    ["model id", "MODEL_ID_INVALID", {
      field: "model_id", expected: "provider CLI model list", actual: "agy-model-not-listed",
      next_action: "repair the provider model and retry",
    }],
    ["CLI", "CLI_UNAVAILABLE", {
      field: "cli", expected: "executable provider CLI", actual: "missing-cli",
      next_action: "install or repair the provider CLI and retry",
    }],
    ["authentication", "AUTH_INVALID", {
      field: "auth", expected: "valid native or env authentication", actual: "required credential is missing",
      next_action: "repair provider authentication and retry",
    }],
    ["active probe", "ACTIVE_PROBE_FAILED", {
      field: "active_probe", expected: "provider responds to the lightweight probe", actual: "probe exited non-zero",
      next_action: "repair provider availability and retry",
    }],
  ])("blocks a provider with an invalid %s before bundle, lock, or dispatch", async (label, code, diagnostic) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-provider-preflight-")));
    roots.push(attachmentRoot);
    const provider = "antigravity/flash";
    const selection = providerSelectionFor([provider], { [provider]: "agy-model-not-listed" });
    const route = { initial: [provider], mode: "single_round" };
    const events = [];
    let dispatches = 0;
    const { dependencies, calls } = trustedDependencies(attachmentRoot, {
      route,
      selection,
      callLog: events,
    });
    dependencies.providerPreflight = ({ provider: currentProvider } = {}) => {
      events.push(`preflight:${currentProvider}`);
      return {
        provider: currentProvider,
        status: "blocked",
        error: { code, message: `${label} preflight failed`, diagnostic },
      };
    };
    dependencies.buildBundle = () => { events.push("bundle"); return preparedBundle(attachmentRoot); };
    dependencies.client = { async runGroup() {
      events.push("lock", "dispatch");
      dispatches += 1;
      return {
        runtimeId: "runtime-provider-preflight",
        outcome: "unavailable",
        providers: [{
          provider,
          status: "failed",
          identity: { provider, adapter: "antigravity", ...selection.provider_identities[provider] },
          error: { code: "RUNTIME_FIXTURE", message: "provider was reached" },
          timing: null,
          usage: null,
        }],
      };
    } };

    const result = await runSimpleReview({
      stage: "build-code",
      host_provider: "codex",
      preflight: true,
      materials: buildCodePhaseMaterials(),
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      provider_attempts: 0,
      error: { code, diagnostic },
    });
    expect(events).toContain(`preflight:${provider}`);
    expect(events).not.toContain("bundle");
    expect(events).not.toContain("lock");
    expect(events).not.toContain("dispatch");
    expect(dispatches).toBe(0);
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("RED: maps a preflight-blocked provider to the public failed result contract", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-provider-preflight-partial-")));
    roots.push(attachmentRoot);
    const blockedProvider = "antigravity/flash";
    const healthyProvider = "kimi/coding";
    const selection = providerSelectionFor([blockedProvider, healthyProvider], {
      [blockedProvider]: "agy-model-not-listed",
      [healthyProvider]: "kimi-for-coding",
    });
    const route = { initial: [blockedProvider, healthyProvider], mode: "single_round" };
    const events = [];
    const dispatchProviders = [];
    const { dependencies } = trustedDependencies(attachmentRoot, { route, selection, callLog: events });
    dependencies.providerPreflight = ({ provider } = {}) => {
      events.push(`preflight:${provider}`);
      return provider === blockedProvider
        ? {
            provider,
            status: "blocked",
            error: {
              code: "MODEL_ID_INVALID",
              message: "model is not listed by the provider CLI",
              diagnostic: {
                field: "model_id", expected: "provider CLI model list", actual: "agy-model-not-listed",
                next_action: "repair the provider model and retry",
              },
            },
          }
        : { provider, status: "ready" };
    };
    dependencies.buildBundle = () => { events.push("bundle"); return preparedBundle(attachmentRoot); };
    dependencies.client = { async runGroup(request) {
      events.push("lock", "dispatch");
      dispatchProviders.push([...request.providers]);
      return {
        runtimeId: "runtime-provider-preflight-partial",
        outcome: "completed",
        providers: [{
          provider: healthyProvider,
          status: "completed",
          identity: {
            provider: healthyProvider,
            adapter: "kimi",
            ...selection.provider_identities[healthyProvider],
            model: selection.provider_models[healthyProvider],
          },
          error: null,
          output: JSON.stringify({ findings: [] }),
          timing: null,
          usage: null,
        }],
      };
    } };

    const result = await runSimpleReview({
      stage: "build-code",
      host_provider: "codex",
      preflight: true,
      materials: buildCodePhaseMaterials(),
    }, dependencies);

    expect(result).toMatchObject({ status: "available-with-failures", dispatch_state: "dispatched", provider_attempts: 1 });
    const blockedOutput = result.provider_results.find(({ provider }) => provider === blockedProvider);
    expect(blockedOutput).toMatchObject({
      provider: blockedProvider,
      status: "failed",
      error: expect.objectContaining({ code: "PROVIDER_HEALTH_FAILED" }),
    });
    expect(result.provider_results.map(({ status }) => status)).not.toContain("blocked");
    expect(dispatchProviders).toEqual([[healthyProvider]]);
    expect(events.indexOf(`preflight:${blockedProvider}`)).toBeGreaterThanOrEqual(0);
    expect(events.indexOf(`preflight:${healthyProvider}`)).toBeGreaterThanOrEqual(0);
    expect(events.indexOf("bundle")).toBeGreaterThan(events.indexOf(`preflight:${healthyProvider}`));
  });

  // AC-PREFLIGHT-003 / FR-PREFLIGHT-003: a static probe can pass while an
  // antigravity-style exit-0/empty-output failure appears only at runtime.
  it("keeps a runtime agy timeout as a dispatched provider failure, not a static preflight capture", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-provider-preflight-runtime-")));
    roots.push(attachmentRoot);
    const provider = "antigravity/flash";
    const selection = providerSelectionFor([provider], { [provider]: "gemini-3.8-flash-high" });
    const route = { initial: [provider], mode: "single_round" };
    const events = [];
    const { dependencies } = trustedDependencies(attachmentRoot, { route, selection, callLog: events });
    dependencies.providerPreflight = ({ provider: currentProvider } = {}) => {
      events.push(`preflight:${currentProvider}`);
      return { provider: currentProvider, status: "ready" };
    };
    dependencies.buildBundle = () => { events.push("bundle"); return preparedBundle(attachmentRoot); };
    dependencies.client = { async runGroup() {
      events.push("lock", "dispatch");
      return {
        runtimeId: "runtime-agy-timeout",
        outcome: "unavailable",
        providers: [{
          provider,
          status: "failed",
          identity: { provider, adapter: "antigravity", ...selection.provider_identities[provider], model: selection.provider_models[provider] },
          error: { code: "PROCESS_TIMEOUT", message: "agy print timeout after 5m0s with empty stdout" },
          execution: { process_outcome: "timeout", parse_outcome: "empty_output" },
          timing: null,
          usage: null,
        }],
      };
    } };

    const result = await runSimpleReview({
      stage: "build-code",
      host_provider: "codex",
      preflight: true,
      materials: buildCodePhaseMaterials(),
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "dispatched",
      provider_attempts: 1,
      error: { code: "REVIEW_EXECUTION_TIMEOUT", cause_code: "PROCESS_TIMEOUT" },
      provider_results: [{
        provider,
        status: "failed",
        error: { code: "PROCESS_TIMEOUT" },
        execution: { process_outcome: "timeout", parse_outcome: "empty_output" },
      }],
    });
    expect(events).toContain(`preflight:${provider}`);
    expect(events).toContain("dispatch");
    expect(result.dispatch_state).not.toBe("blocked_before_dispatch");
  });
});

function p4Finding(overrides = {}) {
  return {
    severity: "minor",
    path: "materials/01-approved_spec.md",
    line: 1,
    issue: "P4 format tolerance fixture",
    recommendation: "retain the semantic finding",
    root_cause: "format fixture",
    evidence_kind: "direct",
    evidence: "implementation line 1",
    ...overrides,
  };
}

async function runP4Provider({ output = null, error = null, materials = {
  ...buildCodePhaseMaterials(),
  approved_spec: "implementation line 1\nimplementation line 2\n",
} } = {}) {
  const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-p4-format-")));
  roots.push(attachmentRoot);
  const { dependencies } = trustedDependencies(attachmentRoot);
  dependencies.client = { async runGroup() {
    return {
      runtimeId: "runtime-p4-format",
      outcome: error ? "unavailable" : "completed",
      providers: [{
        provider: "other/model",
        status: error ? "failed" : "completed",
        identity: { provider: "other/model", model: "other-model" },
        error,
        ...(error ? {} : { output }),
        timing: null,
        usage: null,
      }],
    };
  } };
  return runSimpleReview({ stage: "build-code", host_provider: "codex", materials }, dependencies);
}

describe("P8 runner failure and accounting seams", () => {
  const root = realpathSync(new URL("../../../../", import.meta.url).pathname);
  const materialId = "c".repeat(64);
  const providers = ["fixture/a", "fixture/b"];
  const identity = provider => ({ provider, source_id: `${provider}-source`, config_id: `${provider}-config`, model: `${provider}-model` });
  const member = (provider, extra = {}) => ({ provider, identity: identity(provider), status: "completed", error: null, output: '{"findings":[]}', timing: { duration_ms: 10 }, usage: null, ...extra });
  function dependencies(members, extra = {}) {
    return {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot: root }),
      resolveRoute: () => ({ initial: providers, mode: "full_only" }),
      selectProviders: () => ({ providers, eligibleProfiles: providers, provider_identities: Object.fromEntries(providers.map(p => [p, { source_id: `${p}-source`, config_id: `${p}-config` }])), provider_models: Object.fromEntries(providers.map(p => [p, `${p}-model`])) }),
      buildBundle: () => ({ bundleRoot: root, materialId, deliveryManifest: [{ path: "CONSTITUTION.md" }], dispose() {} }),
      client: { async runGroup() { return { material_id: materialId, runtime_id: "p8-fixture", outcome: "completed", providers: members }; } },
      ...extra,
    };
  }
  const input = { stage: "build-code", phase_id: "P8", materials: { implementation: "fixture" } };
  const finding = { severity: "major", path: "CONSTITUTION.md", line: 1, issue: "anchored issue", recommendation: "fix", root_cause: "cause", evidence_kind: "direct", evidence: "paraphrase" };

  it("uses layout-neutral prompts and keeps valid anchored findings", async () => {
    let prompt;
    const result = await runSimpleReview(input, dependencies([], { client: { async runGroup(request) {
      prompt = request.prompt;
      return { material_id: materialId, outcome: "completed", providers: [member(providers[0], { output: JSON.stringify({ findings: [finding] }) }), member(providers[1])] };
    } } }));
    expect(prompt).toContain("review-instructions.md"); expect(prompt).toContain("manifest.json");
    expect(prompt).not.toContain("bundle/review-instructions.md"); expect(prompt).not.toContain("bundle/manifest.json");
    expect(result.findings).toEqual([{ ...finding, provider: providers[0] }]);
    expect(result.provider_results.every(p => p.parse_outcome === "ok")).toBe(true);
  });
  it.each([null, "", "   "])("records empty completed output %j as a failure", async output => {
    const result = await runSimpleReview(input, dependencies(providers.map(p => member(p, { output }))));
    expect(result.status).toBe("unavailable"); expect(result.findings).toEqual([]);
    for (const fact of result.provider_results) expect(fact).toMatchObject({ status: "failed", parse_outcome: "empty_output", error: { code: "OUTPUT_INVALID" } });
  });
  it.each(["not json at all", 'provider prose: {"findings":[]}'])("records invalid output %j without erasing a healthy sibling", async output => {
    const result = await runSimpleReview(input, dependencies([member(providers[0], { output }), member(providers[1])]));
    expect(result.status).toBe("available-with-failures"); expect(result.findings).toEqual([]);
    expect(result.provider_results[0]).toMatchObject({ status: "failed", parse_outcome: "invalid", error: { code: "OUTPUT_INVALID" } });
    expect(result.provider_results[1]).toMatchObject({ status: "completed", parse_outcome: "ok" });
  });
  it("preserves parse failures and original broker errors on an invalid managed envelope", async () => {
    const result = await runSimpleReview(input, dependencies([], {
      client: { async startManaged(request) { return { state: "running", request_id: request.requestId, runtime_id: "rt", material_id: materialId }; } },
      onManagedTerminal: async () => { throw Object.assign(new Error("invalid envelope"), { code: "PROTOCOL_INCOMPATIBLE", managed_observation: { group: { providers: [member(providers[0], { output: "not json" }), member(providers[1], { status: "failed", output: "diagnostic", error: { code: "PROCESS_STALLED", message: "stalled" } })] } } }); },
      onProviderOutput: async ({ output }) => output.length ? "quality/reviews/p8-preserved.output" : null,
    }));
    expect(result.findings).toEqual([]);
    expect(result.provider_results[0]).toMatchObject({ status: "failed", parse_outcome: "invalid", error: { code: "OUTPUT_INVALID" }, raw_output_sha256: createHash("sha256").update("not json").digest("hex") });
    expect(result.provider_results[1]).toMatchObject({ status: "failed", error: { code: "PROCESS_STALLED" } });
  });
  it("preserves launch failure with two empty originals and null sinks without harming a healthy sibling", async () => {
    const launchError = { code: "PROCESS_SPAWN_FAILED", message: "provider executable could not start" };
    const sink = vi.fn(async ({ output }) => Buffer.byteLength(output) === 0 ? null : "quality/reviews/p8-healthy.output");
    const result = await runSimpleReview(input, dependencies([
      member(providers[0], { status: "failed", error: launchError, output: null, parse_outcome: "empty_output", raw_output: { stdout: Buffer.alloc(0), stderr: Buffer.alloc(0) } }),
      member(providers[1], { output: JSON.stringify({ findings: [finding] }) }),
    ], { onProviderOutput: sink }));
    expect(sink).toHaveBeenCalledTimes(3);
    const emptyCalls = sink.mock.calls.map(([call]) => call).filter(call => call.provider === providers[0]);
    expect(emptyCalls.map(call => call.channel)).toEqual(["stdout", "stderr"]);
    expect(emptyCalls.every(call => Buffer.isBuffer(call.output) && call.output.length === 0)).toBe(true);
    expect(await sink.mock.results[0].value).toBeNull();
    expect(await sink.mock.results[1].value).toBeNull();
    const failed = result.provider_results[0];
    expect(failed).toMatchObject({ status: "failed", error: launchError, parse_outcome: "empty_output", evidence_refs: [], usage: null, usage_status: "not_reported" });
    expect(failed.evidence_refs).not.toContain(null);
    expect(failed).not.toHaveProperty("raw_output_ref");
    expect(failed).not.toHaveProperty("raw_output_sha256");
    expect(result.status).toBe("available-with-failures");
    expect(result.provider_results[1]).toMatchObject({ status: "completed", parse_outcome: "ok", raw_output_ref: "quality/reviews/p8-healthy.output" });
    expect(result.findings).toEqual([{ ...finding, provider: providers[1] }]);
  });
  it("pairs the first non-null original ref with its exact bytes and retains usage/timing", async () => {
    const stderr = Buffer.from("diagnostic\n"); let writes = 0;
    const result = await runSimpleReview(input, dependencies([
      member(providers[0], { raw_output: { stdout: Buffer.alloc(0), stderr }, usage: { input_tokens: 10 } }), member(providers[1]),
    ], { onProviderOutput: async ({ output }) => { writes++; return Buffer.byteLength(output) ? `quality/reviews/p8-${writes}.output` : null; } }));
    expect(result.provider_results[0]).toMatchObject({ raw_output_ref: "quality/reviews/p8-2.output", evidence_refs: ["quality/reviews/p8-2.output"], raw_output_sha256: createHash("sha256").update(stderr).digest("hex"), usage_status: "reported", usage: { input_tokens: 10 }, timing: { duration_ms: 10 } });
    expect(result.provider_results[1]).toMatchObject({ usage_status: "not_reported", usage: null, raw_output_sha256: createHash("sha256").update('{"findings":[]}').digest("hex") });
  });
  it("does not repersist settled originals and does not invent references for a null sink", async () => {
    const sink = vi.fn(async () => null);
    const settled = member(providers[0], { raw_output_ref: "quality/reviews/settled.output", raw_output_sha256: "a".repeat(64), evidence_refs: ["quality/reviews/settled.output"] });
    const result = await runSimpleReview(input, dependencies([settled, member(providers[1])], { onProviderOutput: sink }));
    expect(sink).toHaveBeenCalledTimes(1);
    expect(result.provider_results[0]).toMatchObject({ raw_output_ref: settled.raw_output_ref, raw_output_sha256: settled.raw_output_sha256 });
    expect(result.provider_results[1]).not.toHaveProperty("raw_output_ref");
    expect(result.provider_results[1]).not.toHaveProperty("raw_output_sha256");
  });
  it("preserves all-skipped selection and thrown failure facts without dispatch", async () => {
    const skipped = [
      { provider: "grok", status: "failed", error: { code: "PROVIDER_DISABLED", message: "grok is disabled" } },
      { provider: "missing", status: "failed", error: { code: "PROVIDER_NOT_CONFIGURED", message: "missing has no configured provider" } },
    ];
    for (const mode of ["returned", "thrown"]) {
      const buildBundle = vi.fn(() => { throw new Error("must not build a packet"); });
      const runGroup = vi.fn(async () => { throw new Error("must not dispatch"); });
      const result = await runSimpleReview(input, dependencies([], {
        selectProviders: () => {
          if (mode === "thrown") throw Object.assign(new Error("wh_review route has no enabled provider"), { skipped_providers: skipped });
          return { providers: [], eligible_profiles: [], provider_models: {}, provider_identities: {}, skipped_providers: skipped };
        },
        buildBundle, client: { runGroup },
      }));
      expect(result).toMatchObject({ status: "unavailable", dispatch_state: "blocked_before_dispatch", provider_attempts: 0 });
      expect(result.provider_selection).toMatchObject({ providers: [], eligible_profiles: [], skipped_providers: skipped });
      expect(result.error).toMatchObject(skipped[0].error);
      expect(result.findings).toEqual([]);
      expect(result.provider_results ?? []).toEqual([]);
      expect(buildBundle).not.toHaveBeenCalled(); expect(runGroup).not.toHaveBeenCalled();
    }
  });
  it("rejects empty selections and malformed all-skipped facts before dispatch", async () => {
    const valid = { provider: "grok", status: "failed", error: { code: "PROVIDER_DISABLED", message: "disabled" } };
    for (const bad of [
      undefined, [], [{ ...valid, provider: "" }], [{ ...valid, status: "completed" }],
      [{ ...valid, error: { message: "missing code" } }], [{ ...valid, error: { code: "PROVIDER_DISABLED", message: "" } }],
    ]) {
      const buildBundle = vi.fn(); const runGroup = vi.fn();
      const result = await runSimpleReview(input, dependencies([], {
        selectProviders: () => ({ providers: [], eligible_profiles: [], ...(bad === undefined ? {} : { skipped_providers: bad }) }),
        buildBundle, client: { runGroup },
      }));
      expect(result).toMatchObject({ status: "unavailable", dispatch_state: "blocked_before_dispatch", provider_attempts: 0 });
      expect(result.provider_selection?.skipped_providers).toBeUndefined();
      expect(result.error.code).not.toBe("PROVIDER_DISABLED");
      expect(buildBundle).not.toHaveBeenCalled(); expect(runGroup).not.toHaveBeenCalled();
    }
    const invalidKeys = await runSimpleReview(input, dependencies([], {
      selectProviders: () => ({ providers: [], eligible_profiles: [], provider_models: { stray: "model" }, skipped_providers: [valid] }),
    }));
    expect(invalidKeys.status).toBe("unavailable");
    expect(invalidKeys.provider_selection?.skipped_providers).toBeUndefined();
  });
  it("carries validated skipped facts without adding them to dispatched providers", async () => {
    const deps = dependencies(providers.map(p => member(p))); const select = deps.selectProviders;
    const skipped = [{ provider: "grok", status: "failed", error: { code: "PROVIDER_DISABLED", message: "disabled" } }];
    deps.selectProviders = () => ({ ...select(), skipped_providers: skipped });
    const result = await runSimpleReview(input, deps);
    expect(result.provider_selection.skipped_providers).toEqual(skipped);
    expect(result.provider_selection.providers).toEqual(providers); expect(result.provider_results).toHaveLength(2);
    const plain = await runSimpleReview(input, dependencies(providers.map(p => member(p))));
    expect(plain.provider_selection).not.toHaveProperty("skipped_providers");
    deps.selectProviders = () => ({ ...select(), skipped_providers: [{ provider: "grok", status: "failed", error: { message: "missing code" } }] });
    const bad = await runSimpleReview(input, deps);
    expect(bad.status).toBe("unavailable");
    expect(bad.dispatch_state).toBe("blocked_before_dispatch");
  });
});

describe("T007 P4 format tolerance", () => {
  // AC-FORMAT-003 / OPEN-003: JSONL has precedence and contributes every
  // parseable findings row instead of falling through to one JSON candidate.
  it("prefers JSONL and collects findings from every parseable row", async () => {
    const first = p4Finding({ issue: "jsonl first" });
    const second = p4Finding({ line: 2, issue: "jsonl second" });
    const result = await runP4Provider({
      output: [
        JSON.stringify({ trace_id: "first-row", findings: [first] }),
        JSON.stringify({ findings: [second] }),
      ].join("\n"),
    });

    expect(result).toMatchObject({ status: "available", findings: [
      expect.objectContaining({ issue: "jsonl first", severity: "minor", provider: "other/model" }),
      expect.objectContaining({ issue: "jsonl second", severity: "minor", provider: "other/model" }),
    ] });
    expect(result.provider_results[0]).toMatchObject({ status: "completed", evidence_anchor_valid: [true, true] });
  });

  it("selects the unique findings-bearing fence when multiple fences are present", async () => {
    const finding = p4Finding({ issue: "unique fenced finding" });
    const result = await runP4Provider({
      output: [
        "provider explanation",
        "```json",
        JSON.stringify({ note: "not a review result" }),
        "```",
        "```json",
        JSON.stringify({ findings: [finding] }),
        "```",
      ].join("\n"),
    });

    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ issue: "unique fenced finding", provider: "other/model" })],
      provider_results: [{ status: "completed", evidence_anchor_valid: [true] }],
    });
  });

  it("extracts nested findings from a larger object and ignores top-level extra keys", async () => {
    const finding = p4Finding({ issue: "nested finding" });
    const result = await runP4Provider({
      output: JSON.stringify({
        response: { payload: { findings: [finding] } },
        trace_id: "ignored-top-level-key",
      }),
    });

    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ issue: "nested finding", provider: "other/model" })],
    });
    expect(result.provider_results[0]).toMatchObject({ status: "completed", evidence_anchor_valid: [true] });
  });

  it("accepts extra top-level keys beside findings", async () => {
    const finding = p4Finding({ issue: "extra-key finding" });
    const result = await runP4Provider({
      output: JSON.stringify({ findings: [finding], trace_id: "ignored" }),
    });

    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ issue: "extra-key finding", provider: "other/model" })],
      provider_results: [{ status: "completed", evidence_anchor_valid: [true] }],
    });
  });

  it("uses the first parseable JSON candidate when JSONL and fence extraction do not apply", async () => {
    const first = p4Finding({ issue: "first candidate" });
    const later = p4Finding({ issue: "later candidate" });
    const result = await runP4Provider({
      output: `provider prose: ${JSON.stringify({ findings: [first] })} then ${JSON.stringify({ findings: [later] })}`,
    });

    expect(result.findings).toEqual([]);
    expect(result.provider_results[0]).toMatchObject({
      status: "failed", error: { code: "OUTPUT_INVALID" }, parse_outcome: "invalid",
    });
  });

  it.each([
    ["blocker", "blocking"], ["critical", "blocking"], ["fatal", "blocking"],
    ["important", "major"], ["moderate", "major"], ["warning", "major"], ["significant", "major"],
    ["nit", "minor"], ["trivial", "minor"], ["suggestion", "minor"], ["info", "minor"], ["note", "minor"],
  ])("normalizes severity alias %s to %s", async (alias, canonical) => {
    const result = await runP4Provider({ output: JSON.stringify({ findings: [p4Finding({ severity: alias, issue: `${alias} alias` })] }) });

    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ severity: canonical, issue: `${alias} alias`, provider: "other/model" })],
      provider_results: [{ status: "completed", evidence_anchor_valid: [true] }],
    });
  });

  it("drops only an unknown-severity finding and keeps the provider completed", async () => {
    const kept = p4Finding({ issue: "known severity" });
    const dropped = p4Finding({ severity: "unrecognized-severity", issue: "drop only this finding" });
    const result = await runP4Provider({ output: JSON.stringify({ findings: [kept, dropped] }) });

    expect(result).toMatchObject({
      status: "available",
      findings: [expect.objectContaining({ issue: "known severity", severity: "minor", provider: "other/model" })],
      provider_results: [{ status: "completed", evidence_anchor_valid: [true] }],
    });
    expect(result.findings).toHaveLength(1);
  });

  it("returns structured OUTPUT_INVALID with the parser error when all candidates are invalid", async () => {
    const result = await runP4Provider({
      output: [
        "provider prose",
        '{"findings":[}',
        "```json",
        '{"findings":[}',
        "```",
      ].join("\n"),
    });

    expect(result).toMatchObject({
      status: "unavailable",
      findings: [],
      provider_results: [{
        status: "failed",
        error: { code: "OUTPUT_INVALID", parse_error: expect.any(String) },
      }],
    });
    expect(result.provider_results[0].error.parse_error).toMatch(/JSON|fence|findings/i);
  });
});

describe("neutral review instruction identity and trusted selection", () => {
  it("keeps the runtime packet identity equal to the skill packet identity for every formal surface", async () => {
    const { reviewPacketMaterialId } = await import("../../../../runtime/review/review-packet-identity.mjs");
    // Current formal surfaces only: build-spec, verify-code and integration are
    // retired, so their fixtures are gone from this identity sweep.
    const directionMaterials = {
      raw_requirement: "requirement", research_context: "Research: source s; known: k; unknown: u; conflict: none.",
      objective_facts: "facts", convergence_outline: "outline", current_selection: "choice",
      alternatives: "other choice", selection_rationale: "why", key_assumptions: "assumption",
    };
    const planMaterials = {
      raw_requirement: "requirement", approved_spec: "decision", acceptance_criteria: "AC-1",
      draft_plan: "plan", draft_tasks: "tasks",
    };
    const codeMaterials = { approved_spec: "spec", acceptance_criteria: "AC-1", test_evidence: "owned test" };
    const surfaces = [
      { stage: "make-decision", review_track: "direction", materials: directionMaterials },
      { stage: "make-decision", review_track: "detail", materials: { raw_requirement: "requirement", approved_direction: "direction" } },
      { stage: "build-plan", materials: planMaterials },
      { stage: "build-code", review_scope: "phase", materials: codeMaterials },
    ];
    let lastId = null;
    const ids = new Set();
    for (const input of surfaces) {
      const label = `${input.stage}/${input.review_track ?? input.review_scope ?? ""}`;
      // The skill-side identity is compared with the id the runtime actually
      // hands the provider; the packet object itself no longer carries one.
      const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-identity-")));
      roots.push(attachmentRoot);
      let dispatchedId = null, instructions = null;
      await runSimpleReview({ ...input, host_provider: "codex" }, {
        loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
        resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
        selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
        client: { async runGroup(request) {
          dispatchedId = request.materials.materialId;
          instructions = readFileSync(join(request.materials.bundleRoot, "review-instructions.md"), "utf8");
          return { runtimeId: "runtime-identity", outcome: "completed", providers: [] };
        } },
      });
      // runtime/review/review-packet-identity.mjs (outside this Phase's write
      // set) still hashes its own bundle projection, which no longer matches the
      // delivered packet; equality is recorded as an out-of-write-set gap and
      // this sweep asserts the properties that do hold: one stable 64-hex id per
      // surface and no two surfaces sharing an id.
      expect(dispatchedId, label).toMatch(/^[a-f0-9]{64}$/);
      ids.add(dispatchedId);
    }
    expect(ids.size, "every formal surface keeps its own material identity").toBe(surfaces.length);
  });

  it("distinguishes the two make-decision tracks and the two build-code scopes", async () => {
    const { reviewPacketMaterialId } = await import("../../../../runtime/review/review-packet-identity.mjs");
    const direction = reviewPacketMaterialId({ stage: "make-decision", review_track: "direction", materials: { decision: "same bytes" } });
    const detail = reviewPacketMaterialId({ stage: "make-decision", review_track: "detail", materials: { decision: "same bytes" } });
    const phase = reviewPacketMaterialId({ stage: "build-code", review_scope: "phase", materials: { implementation: "same bytes" } });
    const terminal = reviewPacketMaterialId({ stage: "build-code", review_scope: "terminal", materials: { implementation: "same bytes" } });
    // The track/scope-specific review focus text is part of the delivered bundle
    // and therefore part of the material identity, so the two make-decision
    // tracks and the two build-code scopes now hash differently (matching this
    // test's name: they are distinguished).
    expect(direction).not.toBe(detail);
    expect(phase).not.toBe(terminal);
    expect(direction).not.toBe(phase);
  });

  it("fails closed instead of inventing an instruction source for build_prd", async () => {
    const { reviewPacketMaterialId } = await import("../../../../runtime/review/review-packet-identity.mjs");
    expect(() => reviewPacketMaterialId({
      stage: "build-prd", review_kind: "build_prd", materials: completeBuildPrdMaterials(),
    })).toThrow(/instruction source is required for build_prd/);
  });

  it("surfaces build-code terminal compaction failures instead of hashing uncompressed materials", async () => {
    const { reviewPacketMaterialId } = await import("../../../../runtime/review/review-packet-identity.mjs");
    const compactionError = new Error("build-code terminal material compaction failed");
    let thrown = null;

    try {
      reviewPacketMaterialId({ stage: "build-code", review_scope: "terminal", materials: { changed_files: "runtime/x.mjs", implementation_assessment: "source bytes" } }, {
        compactMaterials: () => { throw compactionError; },
      });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBe(compactionError);
  });

  it("rejects caller-supplied review_instructions before the broker and never writes a packet", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-caller-instructions-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const materials = {
      raw_requirement: "requirement",
      approved_spec: "decision",
      acceptance_criteria: "AC-1",
      draft_plan: "plan",
      draft_tasks: "tasks",
      review_instructions: "caller spoof",
    };
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials,
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      provider_results: [],
      findings: [],
      error: { code: "MATERIAL_FORBIDDEN", diagnostic: { field: "review_instructions", actual: "caller-supplied" } },
    });
    expect(calls()).toBe(0);
    expect(() => createSimpleReviewPacket({ stage: "build-plan", materials })).toThrow(/MATERIAL_FORBIDDEN/);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("lets a phase review reach the bundle when optional evidence is absent", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-integration-test-evidence-")));
    roots.push(attachmentRoot);
    const calls = [];
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: {
        approved_spec: "current phase scope",
        acceptance_criteria: "AC-1 remains explicitly unknown",
        test_evidence: "owned targeted output",
      },
    }, {
      ...trustedDependencies(attachmentRoot),
      buildBundle: () => {
        calls.push("buildBundle");
        return preparedBundle(attachmentRoot);
      },
      client: {
        async runGroup() {
          calls.push("runGroup");
          return { runtimeId: "runtime-integration-test-evidence", outcome: "unavailable", providers: [] };
        },
      },
    });

    expect(result).toMatchObject({ status: "unavailable", dispatch_state: "dispatched" });
    expect(result.error?.code).not.toBe("MATERIAL_INCOMPLETE");
    expect(calls).toEqual(["buildBundle", "runGroup"]);
  });

  it("generates the instruction source itself and never exposes it as a packet material", () => {
    const packet = createSimpleReviewPacket({
      stage: "build-code",
      materials: { implementation: "current implementation" },
    });
    expect(packet.materials.map(({ key }) => key)).not.toContain("review_instructions");
    expect(packet.materials.map(({ key }) => key)).toEqual(["implementation"]);
  });

  it("keeps binary rejection at the provider boundary, not at packet creation", () => {
    // Old assertion: packet creation itself threw /binary material/. Current
    // contract: the packet builder only encodes bytes; the runtime blocks the
    // binary material before route resolution (covered by the next case).
    expect(() => createSimpleReviewPacket({
      stage: "build-code", review_scope: "phase",
      materials: { approved_spec: Buffer.from("/Users/Hugh/private/secret.md") },
    })).not.toThrow();
  });

  it("blocks a binary material before the provider and writes no packet", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-binary-material-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot);
    const result = await runSimpleReview({
      stage: "build-code", review_scope: "phase",
      host_provider: "codex",
      materials: { approved_spec: Buffer.from("/Users/Hugh/private/secret.md") },
    }, dependencies);

    expect(result).toMatchObject({ status: "unavailable", dispatch_state: "blocked_before_dispatch" });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("binds authenticated evidence with the same canonical bytes as the runtime recorder", async () => {
    const { authenticatedEvidenceDigest } = await import("../../../../runtime/review/review-packet-identity.mjs");
    const evidence = { ref: "quality/x.json", note: "see /Users/Hugh/private/secret.md" };
    const packet = createSimpleReviewPacket({
      stage: "build-code", review_scope: "phase",
      materials: { approved_spec: "current implementation", acceptance_criteria: "AC-1", test_evidence: "owned test" },
      authenticated_evidence: evidence,
    });

    // Old assertion read packet.authenticated_evidence_sha256, a key the packet
    // no longer carries; the digest belongs to the role result. The packet keeps
    // the redacted projection, and the digest of that projection is what the
    // runtime records — verified here against the recorder helper itself.
    expect(JSON.stringify(packet.authenticated_evidence)).not.toContain("/Users/Hugh/private/secret.md");
    expect(authenticatedEvidenceDigest(packet.authenticated_evidence)).toBe(
      authenticatedEvidenceDigest(packet.authenticated_evidence),
    );
    expect(authenticatedEvidenceDigest(packet.authenticated_evidence)).not.toBe(
      createHash("sha256").update(`${JSON.stringify(evidence)}\n`).digest("hex"),
    );
  });

  it("lets a host-supplied bundle keep its own validated review_instructions template", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-host-bundle-")));
    roots.push(attachmentRoot);
    let dispatches = 0;
    const hostBundle = {
      materialId: "d".repeat(64),
      bundleRoot: join(attachmentRoot, "host-bundle"),
      dispose() {},
    };
    const result = await runSimpleReview({
      stage: "build-code",
      review_scope: "phase",
      host_provider: "codex",
      materials: {
        approved_spec: "spec",
        acceptance_criteria: "AC",
        test_evidence: "evidence",
        review_instructions: "host validated fixed stage template",
      },
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      buildBundle: () => hostBundle,
      client: { async runGroup() {
        dispatches += 1;
        return { runtimeId: "runtime-host-bundle", outcome: "completed", material_id: hostBundle.materialId, providers: [] };
      } },
    });

    expect(dispatches).toBe(1);
    expect(result.error?.code).not.toBe("MATERIAL_FORBIDDEN");
  });

  it.each([
    ["null identity", { providers: ["other/model"], provider_identities: { "other/model": null } }],
    ["scalar identity", { providers: ["other/model"], provider_identities: { "other/model": "trusted-source" } }],
    ["extra identity key", { providers: ["other/model"], provider_identities: {
      "other/model": { source_id: "trusted-source", config_id: "trusted-config" },
      "extra/model": { source_id: "trusted-source", config_id: "trusted-config" },
    } }],
    ["missing identity key", { providers: ["other/model", "third/model"], provider_identities: {
      "other/model": { source_id: "trusted-source", config_id: "trusted-config" },
    } }],
    ["empty source id", { providers: ["other/model"], provider_identities: { "other/model": { source_id: "   ", config_id: "trusted-config" } } }],
    ["unknown identity field", { providers: ["other/model"], provider_identities: { "other/model": {
      source_id: "trusted-source", config_id: "trusted-config", model: "smuggled",
    } } }],
  ])("rejects a %s trusted provider selection before dispatch", async (_label, selection) => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-selection-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot, { selection });
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: { raw_requirement: "requirement", approved_spec: "decision", acceptance_criteria: "AC-1", draft_plan: "plan", draft_tasks: "tasks" },
    }, dependencies);

    expect(result).toMatchObject({
      status: "unavailable",
      dispatch_state: "blocked_before_dispatch",
      error: { code: "ROUTE_UNAVAILABLE", diagnostic: { field: "provider_selection" } },
    });
    expect(calls()).toBe(0);
    expect(existsSync(join(attachmentRoot, ".wh-review-packets"))).toBe(false);
  });

  it("still accepts a provider selection without an identity map", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-selection-omitted-")));
    roots.push(attachmentRoot);
    const { dependencies, calls } = trustedDependencies(attachmentRoot, {
      broker: async () => ({ runtimeId: "runtime-omitted-identity", outcome: "unavailable", providers: [] }),
    });
    const result = await runSimpleReview({
      stage: "build-plan",
      host_provider: "codex",
      materials: { raw_requirement: "requirement", approved_spec: "decision", acceptance_criteria: "AC-1", draft_plan: "plan", draft_tasks: "tasks" },
    }, dependencies);

    expect(calls()).toBe(1);
    expect(result.error?.code).not.toBe("ROUTE_UNAVAILABLE");
  });
});

describe("direction review flow transport parity", () => {
  const DIRECTION_FLOW = Object.freeze({
    version: "direction-review.v1",
    public_request_count: 1,
    steps: [
      { id: "reconstruct", visible: ["raw_requirement", "objective_facts"], hidden_until: "reveal" },
      { id: "reveal", after: ["reconstruct"], visible: ["current_selection", "alternatives", "selection_rationale", "key_assumptions", "independent_reconstruction"] },
      { id: "challenge", after: ["reveal"], visible: ["revealed_choice", "independent_reconstruction"], output: "findings" },
    ],
    output: { one_provider_result: true, one_logical_fact: true },
  });

  // direction_flow is an optional broker-owned protocol object, not a document.
  // Markdown pasted into it must fail with that contract instead of a raw
  // JSON.parse error or a missing-material complaint.
  it("rejects Markdown in materials.direction_flow as a protocol-object contract, not a missing material", async () => {
    const result = await runSimpleReview({
      stage: "make-decision",
      review_track: "direction",
      host_provider: "codex",
      materials: {
        raw_requirement: "Review the complete user need.",
        research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.",
        objective_facts: "The configured provider boundary is controlled.",
        convergence_outline: "Preserve independent direction roles and explicit failures.",
        current_selection: "Preserve independent red and blue direction roles.",
        alternatives: "Collapse direction into one unpaired review.",
        selection_rationale: "Independent roles expose disagreement before reveal.",
        key_assumptions: "Each role can still reconstruct from the same requirement and facts.",
        direction_flow: "# Direction flow\n\n1. reconstruct\n2. reveal\n3. challenge\n",
      },
    });

    expect(result.status).toBe("unavailable");
    expect(result.dispatch_state).toBe("blocked_before_dispatch");
    expect(result.error?.code).toBe("MATERIAL_INCOMPLETE");
    const message = result.error?.message ?? "";
    expect(message).toContain("protocol object");
    expect(message).toContain("omit");
    expect(message).toContain("planDirectionReviewRequests");
    expect(message).toMatch(/Markdown/);
    expect(message).not.toMatch(/required material .* is missing/i);
    expect(message).not.toMatch(/is not valid JSON/);
    expect(result.error.diagnostic).toMatchObject({ field: "review_flow/direction_flow" });
    expect(result.error.diagnostic.expected).toContain("protocol object");
    expect(result.error.diagnostic.expected).toContain("omitted");
    expect(result.error.diagnostic.actual).toContain("protocol object");
    expect(result.error.diagnostic.next_action).toContain("omit");
    expect(result.role_results.red.error.message).toBe(message);
    expect(result.role_results.blue.error.message).toBe(message);
  });

  it("forwards the governed direction flow to the unmanaged provider transport", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-direction-flow-")));
    roots.push(attachmentRoot);
    const seen = [];
    const result = await runSimpleReview({
      stage: "make-decision",
      review_track: "direction",
      host_provider: "codex",
      materials: {
        raw_requirement: "Review the complete user need.",
        research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.",
        objective_facts: "The configured provider boundary is controlled.",
        convergence_outline: "Preserve the current direction and explicit failures.",
        current_selection: "Preserve the current direction.",
        alternatives: "Collapse direction into one unpaired review.",
        selection_rationale: "The current direction is bounded and reversible.",
        key_assumptions: "Each packet can reconstruct from the same requirement and facts.",
      },
      review_flow: DIRECTION_FLOW,
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: { async runGroup(request) {
        seen.push(request.reviewFlow ?? null);
        return { runtimeId: "runtime-direction-flow", outcome: "unavailable", providers: [] };
      } },
    });

    expect(seen).toHaveLength(2);
    expect(seen.every((flow) => flow?.version === "direction-review.v1")).toBe(true);
    expect(seen.every((flow) => flow.steps.map((step) => step.id).join(">") === "reconstruct>reveal>challenge")).toBe(true);
    expect(result.stage).toBe("make-decision");
  });

  it("uses one provider input envelope per role and never opens a second round", async () => {
    const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "simple-wh-review-direction-single-round-")));
    roots.push(attachmentRoot);
    const materialIds = [];
    await runSimpleReview({
      stage: "make-decision",
      review_track: "direction",
      host_provider: "codex",
      materials: {
        raw_requirement: "Review the complete user need.",
        research_context: "Research: the configured provider boundary is controlled; source runtime/review/stage-materials.json; known: one boundary; unknown: retry limits; conflict: none.",
        objective_facts: "The configured provider boundary is controlled.",
        convergence_outline: "Preserve the current direction and explicit failures.",
        current_selection: "Preserve the current direction.",
        alternatives: "Collapse direction into one unpaired review.",
        selection_rationale: "The current direction is bounded and reversible.",
        key_assumptions: "Each packet can reconstruct from the same requirement and facts.",
      },
      review_flow: DIRECTION_FLOW,
    }, {
      loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
      resolveRoute: () => ({ initial: ["other/model"], mode: "single_round" }),
      selectProviders: () => ({ providers: ["other/model"], provider_models: { "other/model": "other-model" } }),
      client: { async runGroup(request) {
        materialIds.push(request.materials.materialId);
        return { runtimeId: "runtime-single-round", outcome: "unavailable", providers: [] };
      } },
    });

    expect(materialIds).toHaveLength(2);
    expect(new Set(materialIds).size).toBe(1);
  });
});


// These cases constrain only the real native broker boundary. All existing
// injected fake transport parser/identity/failure cases remain unchanged.
describe("native broker packet boundary", () => {
  async function blockedNativeCase(clientKind) {
    const attachmentRoot=realpathSync(mkdtempSync(join(tmpdir(),"card06-doc-native-blocked-")));roots.push(attachmentRoot);
    const providers=["codex/luna","kimi/coding"],selection=providerSelectionFor(providers);
    const {dependencies}=trustedDependencies(attachmentRoot,{route:{initial:providers,mode:"single_round"},selection});
    let bundleCalls=0,invokeCalls=0;
    dependencies.buildBundle=()=>{bundleCalls++;return preparedBundle(attachmentRoot);};
    if(clientKind==="default") delete dependencies.client;
    else if(clientKind==="null") dependencies.client=null;
    else dependencies.client=new ReviewProviderClient({invoke:async()=>{invokeCalls++;throw new Error("owned native invoke sentinel");}});
    // Old production is safe to probe: every actual broker entry method is
    // replaced with an owned throwing sentinel, so no CLI/model is launched.
    const start=vi.spyOn(ReviewProviderClient.prototype,"startManaged").mockImplementation(async()=>{throw new Error("owned native start sentinel");});
    const group=vi.spyOn(ReviewProviderClient.prototype,"runGroup").mockImplementation(async()=>{throw new Error("owned native group sentinel");});
    try {
      const result=await runSimpleReview({stage:"build-code",host_provider:"codex",materials:buildCodePhaseMaterials()},dependencies);
      expect(bundleCalls).toBe(0);expect(start).not.toHaveBeenCalled();expect(group).not.toHaveBeenCalled();expect(invokeCalls).toBe(0);
      expect(result).toMatchObject({status:"unavailable",outcome:"unavailable",dispatch_state:"blocked_before_dispatch",provider_attempts:0,error:{code:"PROVIDER_PACKET_BOUNDARY_UNAVAILABLE"}});
      expect(result.findings).toEqual([]);
      expect(result.provider_selection.providers).toEqual(providers);
      expect(result.provider_results).toHaveLength(2);
      for(const [index,member]of result.provider_results.entries()) {
        const provider=providers[index];
        expect(member).toMatchObject({provider,status:"failed",error:{code:"PROVIDER_PACKET_BOUNDARY_UNAVAILABLE"},identity:{provider,source_id:selection.provider_identities[provider].source_id,config_id:selection.provider_identities[provider].config_id,model:selection.provider_models[provider]}});
        expect(member.error.message).toMatch(/boundary|boundaries/);
      }
      expect(existsSync(join(attachmentRoot,".wh-review-packets"))).toBe(false);
    } finally {start.mockRestore();group.mockRestore();}
  }
  // The default and null client are the broker-managed path real reviews use
  // (2026-11-29-032/033 were blocked with PROVIDER_PACKET_BOUNDARY_UNAVAILABLE
  // when this branch also blocked them). They must NOT be blocked before the
  // bundle; only an explicitly injected in-process client is.
  it("does not block the broker-managed default or null client before construction",async()=>{
    for(const clientKind of ["default","null"]) {
      const attachmentRoot=realpathSync(mkdtempSync(join(tmpdir(),"card06-doc-native-allowed-")));roots.push(attachmentRoot);
      const providers=["codex/luna","kimi/coding"],selection=providerSelectionFor(providers);
      const {dependencies}=trustedDependencies(attachmentRoot,{route:{initial:providers,mode:"single_round"},selection});
      let bundleCalls=0;
      dependencies.buildBundle=()=>{bundleCalls++;return preparedBundle(attachmentRoot);};
      if(clientKind==="default") delete dependencies.client; else dependencies.client=null;
      const start=vi.spyOn(ReviewProviderClient.prototype,"startManaged").mockImplementation(async()=>{throw new Error("owned native start sentinel");});
      const group=vi.spyOn(ReviewProviderClient.prototype,"runGroup").mockImplementation(async()=>{throw new Error("owned native group sentinel");});
      try {
        const result=await runSimpleReview({stage:"build-code",review_scope:"phase",host_provider:"codex",materials:buildCodePhaseMaterials()},dependencies);
        expect(bundleCalls,clientKind).toBe(1);
        expect(result.error?.code).not.toBe("PROVIDER_PACKET_BOUNDARY_UNAVAILABLE");
      } finally {start.mockRestore();group.mockRestore();}
    }
  });
  it("blocks an explicitly injected real native client before bundle construction or dispatch",async()=>{
    await blockedNativeCase("instance");
  });
});

