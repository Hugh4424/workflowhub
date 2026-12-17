import { afterEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { PACKET_SOURCE_PREFIX, loadTrustedThirdReviewConfig, migrateWhReviewConfig, probeThirdReviewBroker, resolveTrustedReviewRoute, restoreWhReviewConfig, selectTrustedReviewProviderSelection, selectTrustedReviewProviders, validateAllWhReviewRoutes } from "../third-review-host-config.mjs";

import { validateProviderResultsAgainstSelection } from "../simple-review-runner.mjs";

const roots = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

function configuredRoot() {
  const root = mkdtempSync(join(tmpdir(), "wh-review-host-config-")); roots.push(root);
  const packetRoot = join(root, "packets"); const runtimeRoot = join(root, "runtime"); const home = join(root, "home"); const brokerConfig = join(root, "3rd-review.json");
  mkdirSync(packetRoot); mkdirSync(runtimeRoot); mkdirSync(join(home, ".config", "workflowhub"), { recursive: true });
  writeFileSync(brokerConfig, JSON.stringify({
    version: 4,
    tiers: [["opencode", "kimi"], ["claude-code", "codex"]],
    runtime: { root: runtimeRoot },
    providers: {
      opencode: { enabled: true, source_id: "source-opencode", model: "opencode/deepseek-flash" }, kimi: { enabled: true, source_id: "source-kimi", model: "kimi-for-coding" },
      "claude-code": { enabled: true, source_id: "source-claude-code", model: "claude-opus-4-8" }, codex: { enabled: true, source_id: "source-codex", model: "gpt-5.6-codex" },
    },
    attachment_roots: [{ root: packetRoot, sources: [PACKET_SOURCE_PREFIX] }],
  }));
  const hostConfig = join(home, ".config", "workflowhub", "config.json");
  writeFileSync(hostConfig, JSON.stringify({ task_dir: root, third_review: { command: [process.execPath, "/broker/scripts/3rd-review.mjs"], config: brokerConfig, attachment_root: packetRoot } }));
  return { packetRoot, runtimeRoot, brokerConfig, hostConfig };
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

describe("trusted third-review host configuration", () => {
  it("accepts active routes without a configurable heterologous threshold and rejects the retired key", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "detail": { initial: ["kimi"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "make-decision", requestedTrack: "detail" });
    expect(resolveTrustedReviewRoute(trusted.whReview, "make-decision", "detail")).toEqual({ initial: ["kimi"], mode: "single_round" });
    host.wh_review.stages["detail"].minimum_heterologous = 1;
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "make-decision", requestedTrack: "detail" }))
      .toThrow(/minimum_heterologous is retired/i);
  });

  it("migrates duplicate profiles to the ordered route and restores only with a matching current hash", () => {
    const { hostConfig } = configuredRoot();
    const config = JSON.parse(readFileSync(hostConfig, "utf8"));
    config.wh_review = {
      version: 2,
      profiles: {
        kimi: { model: null, effort: null, thinking: null, priority: 1 },
        opencode: { model: null, effort: null, thinking: null, priority: 2 },
      },
      stages: {
        "make-decision": { direction: { initial: ["kimi", "opencode"], mode: "single_round" } },
      },
      secret_preserved: "fixture",
    };
    writeFileSync(hostConfig, `${JSON.stringify(config)}\n`);
    const before = readFileSync(hostConfig);
    const backupPath = join(dirname(hostConfig), "config.json.backup");
    const migrated = migrateWhReviewConfig({ configPath: hostConfig, backupPath, expectedHash: sha256(before) });
    expect(migrated.beforeHash).toBe(sha256(before));
    expect(readFileSync(backupPath)).toEqual(before);
    const after = JSON.parse(readFileSync(hostConfig, "utf8"));
    expect(after.wh_review).toEqual({
      version: 2,
      stages: { "make-decision": { direction: { initial: ["kimi", "opencode"], mode: "single_round" } } },
      secret_preserved: "fixture",
    });
    const restoredTarget = join(dirname(hostConfig), "restore-target.json");
    writeFileSync(restoredTarget, readFileSync(hostConfig));
    const restored = restoreWhReviewConfig({
      configPath: restoredTarget,
      backupPath,
      expectedCurrentHash: sha256(readFileSync(restoredTarget)),
      expectedBackupHash: sha256(before),
    });
    expect(restored.restored).toBe(true);
    expect(readFileSync(restoredTarget)).toEqual(before);
    writeFileSync(restoredTarget, Buffer.from("drifted\n"));
    expect(() => restoreWhReviewConfig({
      configPath: restoredTarget,
      backupPath,
      expectedCurrentHash: migrated.afterHash,
      expectedBackupHash: sha256(before),
    })).toThrow(/CONFIG_RESTORE_CONFLICT/);
    expect(readFileSync(restoredTarget, "utf8")).toBe("drifted\n");
  });
  it("loads one canonical packet root only when the broker allowlist accepts its packet source", () => {
    const { packetRoot, brokerConfig, hostConfig } = configuredRoot();
    expect(loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toEqual({ command: [process.execPath, "/broker/scripts/3rd-review.mjs"], config: realpathSync(brokerConfig), attachmentRoot: realpathSync(packetRoot), attachmentSource: PACKET_SOURCE_PREFIX, brokerProbe: { status: "unknown", required_engine: ">=1.2.0", reason: "3rd-review broker does not expose a semver engine_version" } });
  });

  it("does not expose or require the broker runtime root", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.runtime.root = join(brokerConfig, "..", "runtime-not-present");
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    expect(trusted).not.toHaveProperty("runtimeRoot");
  });

  it("keeps broker compatibility unknown when no semver is exposed", () => {
    expect(probeThirdReviewBroker({ version: 4 })).toEqual({
      status: "unknown",
      required_engine: ">=1.2.0",
      reason: "3rd-review broker does not expose a semver engine_version",
    });
  });

  it("reports compatible when the broker meets the declared engine range", () => {
    expect(probeThirdReviewBroker({ version: 4, engine_version: "1.2.0" })).toEqual({
      status: "compatible",
      required_engine: ">=1.2.0",
      detected_version: "1.2.0",
    });
  });

  it("reports incompatible when the broker is below the declared engine range", () => {
    expect(probeThirdReviewBroker({ version: 4, engine_version: "1.1.9" })).toEqual({
      status: "incompatible",
      required_engine: ">=1.2.0",
      detected_version: "1.1.9",
    });
  });

  it("fails loud when the broker allowlist omits the fixed packet source", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    writeFileSync(brokerConfig, JSON.stringify({ version: 4, attachment_roots: [{ root: join(brokerConfig, "..", "packets"), sources: ["skills"] }] }));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toThrow(/packet source.*allowlisted/i);
  });

  it("rejects final and parent symlinks in trusted review roots", () => {
    const { packetRoot, hostConfig, brokerConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    const fixtureRoot = join(dirname(hostConfig), "..", "..", "..");
    const finalLink = join(fixtureRoot, "packet-link");
    symlinkSync(packetRoot, finalLink, "dir");
    roots.push(finalLink);
    host.third_review.attachment_root = finalLink;
    broker.attachment_roots[0].root = finalLink;
    writeFileSync(hostConfig, JSON.stringify(host));
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toThrow(/contains a symlink/i);

    const targetParent = join(fixtureRoot, "packet-parent-target");
    const parentLink = join(fixtureRoot, "packet-parent-link");
    mkdirSync(targetParent);
    mkdirSync(join(targetParent, "packets"));
    symlinkSync(targetParent, parentLink, "dir");
    roots.push(parentLink, targetParent);
    const parentRoot = join(parentLink, "packets");
    host.third_review.attachment_root = parentRoot;
    broker.attachment_roots[0].root = parentRoot;
    writeFileSync(hostConfig, JSON.stringify(host));
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toThrow(/contains a symlink/i);

    const bypassPath = `${parentLink}/../${basename(targetParent)}/packets`;
    host.third_review.attachment_root = bypassPath;
    broker.attachment_roots[0].root = bypassPath;
    writeFileSync(hostConfig, JSON.stringify(host));
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toThrow(/contains a symlink/i);
  });

  it("returns the complete first candidate tier without a host identity", () => {
    const { brokerConfig } = configuredRoot();
    expect(selectTrustedReviewProviders(brokerConfig)).toEqual(["opencode", "kimi"]);
    // A historical host argument is ignored: it no longer excludes a reviewer.
    expect(selectTrustedReviewProviders(brokerConfig, "opencode")).toEqual(["opencode", "kimi"]);
    expect(selectTrustedReviewProviderSelection(brokerConfig, "opencode").eligibleProfiles).toEqual(["opencode", "kimi"]);
  });

  it("moves to the next configured tier only when the earlier tier has no eligible provider", () => {
    const { brokerConfig } = configuredRoot();
    const config = JSON.parse(readFileSync(brokerConfig, "utf8"));
    config.providers.opencode.enabled = false;
    config.providers.kimi.enabled = false;
    writeFileSync(brokerConfig, JSON.stringify(config));
    expect(selectTrustedReviewProviders(brokerConfig)).toEqual(["claude-code", "codex"]);
    expect(selectTrustedReviewProviderSelection(brokerConfig).eligibleProfiles).toEqual(["claude-code", "codex"]);
  });

  it("does not dispatch a disabled provider from a legacy tier when an enabled candidate remains", () => {
    const { brokerConfig } = configuredRoot();
    const config = JSON.parse(readFileSync(brokerConfig, "utf8"));
    config.providers.opencode.enabled = false;
    writeFileSync(brokerConfig, JSON.stringify(config));

    expect(selectTrustedReviewProviders(brokerConfig, "codex")).toEqual(["kimi"]);
    expect(selectTrustedReviewProviderSelection(brokerConfig, "codex")).toMatchObject({
      providers: ["kimi"],
      requestedProfiles: ["kimi"],
      eligibleProfiles: ["kimi"],
    });
  });

  it("fails loud when a fallback tier references an unknown provider", () => {
    const { brokerConfig } = configuredRoot();
    const config = JSON.parse(readFileSync(brokerConfig, "utf8"));
    config.tiers[0] = ["missing-provider"];
    writeFileSync(brokerConfig, JSON.stringify(config));
    expect(() => selectTrustedReviewProviders(brokerConfig, "codex"))
      .toThrow(/tier references unknown provider missing-provider/i);
  });

  // card-03: host_provider is no longer read, so even an unsupported historical
  // host argument neither blocks nor changes the route selection.
  it("ignores a historical host argument, including one outside the 3rd-review registry", () => {
    const { brokerConfig } = configuredRoot();
    const route = { initial: ["kimi"], mode: "full_only" };
    expect(selectTrustedReviewProviderSelection(brokerConfig, "claude", route))
      .toEqual(selectTrustedReviewProviderSelection(brokerConfig, route));
    expect(selectTrustedReviewProviderSelection(brokerConfig, route)).toMatchObject({ providers: ["kimi"], eligibleProfiles: ["kimi"] });
  });

  it("uses a declared wh_review route and dispatches every configured profile", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers["codex/terra"] = { enabled: true, source_id: "source-codex-terra", model: "gpt-5.6-terra" };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "code-phase": { initial: ["codex/terra", "kimi"], mode: "full_only" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    const route = resolveTrustedReviewRoute(trusted.whReview, "build-code");
    expect(route).toMatchObject({ initial: ["codex/terra", "kimi"], mode: "full_only" });
    expect(selectTrustedReviewProviders(brokerConfig, route)).toEqual(["codex/terra", "kimi"]);
    const selection = selectTrustedReviewProviderSelection(brokerConfig, route);
    expect(selection).not.toHaveProperty("sameSourceExcluded");
    expect(selection).toMatchObject({
      requestedProfiles: ["codex/terra", "kimi"],
      providers: ["codex/terra", "kimi"],
      eligibleProfiles: ["codex/terra", "kimi"],
      effectiveProfiles: [
        { provider: "codex/terra", adapter: "codex", model: "gpt-5.6-terra", effort: null, thinking: null },
        { provider: "kimi", adapter: "kimi", model: "kimi-for-coding", effort: null, thinking: null },
      ],
    });
  });

  it("rejects removed review-kind routes", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = {
      version: 2,
      stages: {},
      review_kinds: { removed_kind: { initial: ["kimi"], mode: "single_round" } },
    };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig }))
      .toThrow(/wh_review\.review_kinds is not supported/);
  });

  it("rejects both retired explicit mini-task review routes", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {}, mini_task: {
      design: { initial: ["kimi", "claude-code"], mode: "single_round" },
      implementation: { initial: ["kimi", "claude-code"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({hostConfigPath:hostConfig})).toThrow(/mini_task.*(?:not supported|unsupported)/i);
    host.wh_review={version:2,stages:{"detail":{initial:["kimi"],mode:"single_round"}}};
    writeFileSync(hostConfig,JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    expect(resolveTrustedReviewRoute(trusted.whReview,"make-decision", "detail")).toEqual({initial:["kimi"],mode:"single_round"});
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.design")).toThrow(/unsupported|unknown|review.kind/i);
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.implementation")).toThrow(/unsupported|unknown|review.kind/i);
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.unknown"))
      .toThrow(/unsupported|unknown|mini_task/i);
    expect(brokerConfig).toBeTruthy();
  });

  it("rejects retired routes configured with live provider names", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {}, mini_task: {
      design: { initial: ["opencode/v4flash", "codex/luna"], mode: "single_round" },
      implementation: { initial: ["opencode/v4flash", "codex/luna"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({hostConfigPath:hostConfig})).toThrow(/mini_task.*(?:not supported|unsupported)/i);
    host.wh_review={version:2,stages:{"detail":{initial:["kimi"],mode:"single_round"}}};
    writeFileSync(hostConfig,JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    expect(resolveTrustedReviewRoute(trusted.whReview,"make-decision", "detail")).toEqual({initial:["kimi"],mode:"single_round"});
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.design")).toThrow(/unsupported|unknown|review.kind/i);
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.implementation")).toThrow(/unsupported|unknown|review.kind/i);
  });

  it("rejects retired routes nested under stages without adding a sixth stage", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: { mini_task: {
      design: { initial: ["kimi", "claude-code"], mode: "single_round" },
      implementation: { initial: ["kimi", "claude-code"], mode: "single_round" },
    } } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({hostConfigPath:hostConfig})).toThrow(/mini_task.*(?:not supported|unsupported)/i);
    host.wh_review={version:2,stages:{"detail":{initial:["kimi"],mode:"single_round"}}};
    writeFileSync(hostConfig,JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    expect(resolveTrustedReviewRoute(trusted.whReview,"make-decision", "detail")).toEqual({initial:["kimi"],mode:"single_round"});
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.design")).toThrow(/unsupported|unknown|review.kind/i);
    expect(() => resolveTrustedReviewRoute(trusted.whReview, "build-code", null, "mini_task.implementation")).toThrow(/unsupported|unknown|review.kind/i);
    expect(Object.hasOwn(trusted.whReview.stages, "mini_task")).toBe(false);
  });

  it("preserves make-decision single_round routes without widening provider dispatch", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      direction: { initial: ["kimi"], mode: "single_round" },
      detail: { initial: ["opencode"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    expect(resolveTrustedReviewRoute(trusted.whReview, "make-decision", "direction"))
      .toMatchObject({ initial: ["kimi"], mode: "single_round" });
    expect(resolveTrustedReviewRoute(trusted.whReview, "make-decision", "detail"))
      .toMatchObject({ initial: ["opencode"], mode: "single_round" });
  });

  it("retains every configured profile without a headcount gate", () => {
    const { brokerConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers["kimi/k3"] = { enabled: true, source_id: "source-kimi-k3", model: "kimi-for-coding", thinking: true };
    broker.providers["kimi/coding"] = { enabled: true, source_id: "source-kimi-coding", model: "kimi-for-coding", thinking: true };
    broker.providers["claude-code/opus"] = { enabled: true, source_id: "source-claude-opus", model: "claude-opus-4-8", effort: "high" };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const route = {
      initial: ["kimi/k3", "kimi/coding", "claude-code/opus"], mode: "adaptive",
    };
    expect(selectTrustedReviewProviderSelection(brokerConfig, route)).toMatchObject({
      // Every configured profile is sent to 3rd-review.
      requestedProfiles: ["kimi/k3", "kimi/coding", "claude-code/opus"],
      providers: ["kimi/k3", "kimi/coding", "claude-code/opus"],
      eligibleProfiles: ["kimi/k3", "kimi/coding", "claude-code/opus"],
      effectiveProfiles: [
        { provider: "kimi/k3", adapter: "kimi", model: "kimi-for-coding", effort: null, thinking: true },
        { provider: "kimi/coding", adapter: "kimi", model: "kimi-for-coding", effort: null, thinking: true },
        { provider: "claude-code/opus", adapter: "claude-code", model: "claude-opus-4-8", effort: "high", thinking: null },
      ],
    });
    // Multiple profiles on the same model remain selected; selection has no headcount gate.
    expect(selectTrustedReviewProviderSelection(brokerConfig, { ...route }).providers)
      .toEqual(["kimi/k3", "kimi/coding", "claude-code/opus"]);
    expect(selectTrustedReviewProviderSelection(brokerConfig, {
      initial: ["kimi/k3", "kimi/coding"], mode: "adaptive",
    }).providers).toEqual(["kimi/k3", "kimi/coding"]);
  });

  it.each([undefined, "operator-source/grok"])("P2 source normalization accepts broker identity for source %s", (configuredSource) => {
    const { brokerConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    const provider = "grok/grok";
    broker.providers[provider] = { enabled: true, model: "grok-4.6", ...(configuredSource === undefined ? {} : { source_id: configuredSource }) };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const selection = selectTrustedReviewProviderSelection(brokerConfig, "codex", {
      initial: [provider], mode: "full_only",
    });
    // 3rd-review v4 config contract: only an omitted source defaults to the
    // full profile key; the source participates in the normalized config hash.
    const source = configuredSource === undefined ? provider : configuredSource;
    const identity = { provider, adapter: "grok", source_id: source,
      config_id: sha256(JSON.stringify({ id: provider, source_id: source, model: "grok-4.6", effort: null, thinking: null, deadline_ms: null })) };
    expect(selection).toMatchObject({ providers: [provider], eligibleProfiles: [provider] });
    expect(validateProviderResultsAgainstSelection([{ provider, status: "failed", identity }], selection)).toMatchObject({
      providers: [provider],
      provider_identities: { [provider]: { source_id: source, config_id: identity.config_id } },
    });
    for (const wrong of [{ ...identity, source_id: "untrusted-source" }, { ...identity, config_id: "0".repeat(64) }]) {
      expect(() => validateProviderResultsAgainstSelection([{ provider, identity: wrong }], selection)).toThrow(/does not match trusted selection/);
    }
  });

  it.each([null, "", 17, "source\ninvalid", "source\u0000invalid"])("P2 source normalization rejects explicitly invalid source %j", (source) => {
    const { brokerConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers.kimi.source_id = source;
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(() => selectTrustedReviewProviderSelection(brokerConfig, "codex", {
      initial: ["kimi"], mode: "full_only",
    })).toThrow(/source_id.*safe non-empty string/);
  });

  it("uses broker provider definitions and preserves explicit route order", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers["claude-code/opus"] = { enabled: true, source_id: "source-claude-opus", model: "claude-opus-4-8", effort: "high" };
    broker.providers["kimi/coding"] = { enabled: true, source_id: "source-kimi-coding", model: "kimi-for-coding", thinking: true };
    broker.providers["kimi/k3"] = { enabled: true, source_id: "source-kimi-k3", model: "k3", thinking: true };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "code-phase": { initial: ["claude-code/opus", "kimi/coding", "kimi/k3"], mode: "full_only" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig });
    const route = resolveTrustedReviewRoute(trusted.whReview, "build-code");
    expect(route).toMatchObject({
      initial: ["claude-code/opus", "kimi/coding", "kimi/k3"],
      initial: ["claude-code/opus", "kimi/coding", "kimi/k3"],
    });
    expect(route).not.toHaveProperty("profile_priorities");
    expect(selectTrustedReviewProviderSelection(brokerConfig, "codex", route)).toMatchObject({
      requestedProfiles: ["claude-code/opus", "kimi/coding", "kimi/k3"],
      requestedProfileSpecs: [],
      providers: ["claude-code/opus", "kimi/coding", "kimi/k3"],
      eligibleProfiles: ["claude-code/opus", "kimi/coding", "kimi/k3"],
    });
    broker.providers["kimi/k3"].model = "k3-updated";
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(selectTrustedReviewProviderSelection(brokerConfig, "codex", route).effectiveProfiles)
      .toEqual(expect.arrayContaining([expect.objectContaining({ provider: "kimi/k3", model: "k3-updated" })]));
  });

  it("fails loud for a declared disabled route instead of using a legacy tier", () => {
    const { brokerConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers.kimi.enabled = false;
    writeFileSync(brokerConfig, JSON.stringify(broker));
    expect(() => selectTrustedReviewProviders(brokerConfig, "codex", { initial: ["kimi"], mode: "adaptive" })).toThrow(/disabled/i);
  });

  it("derives one round per contract and accepts the retired mode field as inert residue", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "detail": { initial: ["kimi", "claude-code"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(resolveTrustedReviewRoute(loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig }).whReview, "make-decision", "detail"))
      .toEqual({ initial: ["kimi", "claude-code"], mode: "single_round" });
    // Every review point is performed once. A stale mode value cannot widen
    // dispatch or add a round; it is accepted as residue and never read.
    host.wh_review.stages["detail"].mode = "full_on_structural_rework";
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(resolveTrustedReviewRoute(loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig }).whReview, "make-decision", "detail"))
      .toEqual({ initial: ["kimi", "claude-code"], mode: "single_round" });
  });

  it("rejects the retirement-era closure list that could reopen a second non-code round", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "detail": { initial: ["kimi", "claude-code"], closure: ["kimi"], mode: "adaptive" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig }))
      .toThrow(/closure is not supported/);
  });

  it("uses the legacy tier when wh_review or the current stage is absent", () => {
    expect(resolveTrustedReviewRoute(null, "build-code")).toBeNull();
    expect(resolveTrustedReviewRoute({ version: 2, stages: {} }, "build-code")).toBeNull();
  });

  it("keeps non-current route errors as warnings while doctor remains strict", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers["claude-code/opus"] = { enabled: true, source_id: "source-claude-opus", model: "claude-opus-4-8", effort: "high" };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "code-phase": { initial: ["kimi"], mode: "full_only" },
      "spec-maker": { initial: ["claude-code/opus", "kimi"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "build-code" });
    expect(trusted.routeWarnings).toEqual([]);
    host.wh_review.stages["spec-maker"].initial = ["kimi", "claude-code/opus"];
    writeFileSync(hostConfig, JSON.stringify(host));
    const hot = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "build-code" });
    expect(hot.routeWarnings).toHaveLength(0);
    expect(() => validateAllWhReviewRoutes(hot.whReview)).not.toThrow();
  });

  it("returns the validated current route without mutating provider order", () => {
    const { hostConfig } = configuredRoot();
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "code-phase": { initial: ["kimi", "opencode"], mode: "full_only" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "build-code" });
    expect(trusted.whReview.stages["code-phase"].initial).toEqual(["kimi", "opencode"]);
  });

  it("accepts versioned profile identifiers and ignores unrelated malformed profiles for a focused route", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const broker = JSON.parse(readFileSync(brokerConfig, "utf8"));
    broker.providers["opencode/pax3.8"] = { enabled: true, source_id: "source-pax", model: "pax/qwen3.8", effort: "max", thinking: true };
    writeFileSync(brokerConfig, JSON.stringify(broker));
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "code-phase": { initial: ["opencode/pax3.8"], mode: "full_only" },
      "spec-maker": { initial: ["opencode/bad..profile"], mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    expect(loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "build-code" }).whReview)
      .not.toHaveProperty("profiles");
    expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig })).toThrow(/spec-maker\.initial must be a provider id/i);
  });

  it("N3 P2 route accepts omitted legacy minimum through trusted load resolve and selection", () => {
    const { brokerConfig, hostConfig } = configuredRoot();
    const initial = ["opencode", "kimi"];
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    host.wh_review = { version: 2, stages: {
      "direction": { initial, mode: "single_round" },
    } };
    writeFileSync(hostConfig, JSON.stringify(host));
    const trusted = loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "make-decision", requestedTrack: "direction" });
    const route = resolveTrustedReviewRoute(trusted.whReview, "make-decision", "direction");
    expect(route).toEqual({ initial, mode: "single_round" });
    expect(Object.hasOwn(route, "minimum_heterologous")).toBe(false);
    const selected = selectTrustedReviewProviderSelection(trusted.config, route);
    expect(selected.providers).toEqual(initial);
    expect(selected.eligibleProfiles).toEqual(initial);
    expect(selected.requestedProfiles).toEqual(initial);
    expect(selected.skipped_providers).toEqual([]);
    expect(selected.provider_models).toEqual({ opencode: "opencode/deepseek-flash", kimi: "kimi-for-coding" });
    expect(Object.keys(selected.provider_identities)).toEqual(initial);
    expect(selected.provider_identities.opencode.source_id).toBe("source-opencode");
    expect(selected.provider_identities.kimi.source_id).toBe("source-kimi");
    for (const identity of Object.values(selected.provider_identities)) expect(identity.config_id).toMatch(/^[a-f0-9]{64}$/);
  });

  it("N3 P2 route rejects every explicit retired minimum without changing configured provider order", () => {
    const { hostConfig } = configuredRoot();
    const initial = ["opencode", "kimi"];
    const host = JSON.parse(readFileSync(hostConfig, "utf8"));
    const configure = (minimum) => {
      host.wh_review = { version: 2, stages: {
        "direction": { initial, mode: "single_round", minimum_heterologous: minimum },
      } };
      writeFileSync(hostConfig, JSON.stringify(host));
    };
    for (const minimum of [7, null, 0, -1, 1.5, "2"]) {
      configure(minimum);
      expect(() => loadTrustedThirdReviewConfig({ hostConfigPath: hostConfig, requestedStage: "make-decision", requestedTrack: "direction" }))
        .toThrow(/minimum_heterologous is retired/);
    }
  });

});

// P9: one validated global route supplies two identity-derived effective modes.
it("derives the terminal and phase modes from their own contracts without changing the route",()=>{
 const policy={stages:{"code-phase":{initial:["codex/owned"]},"terminal":{initial:["codex/owned"]}}};
 const original=structuredClone(policy);
 expect(resolveTrustedReviewRoute(policy,"build-code",null,null,"terminal")).toEqual({initial:["codex/owned"],mode:"single_round"});
 expect(resolveTrustedReviewRoute(policy,"build-code",null,null,"phase")).toEqual({initial:["codex/owned"],mode:"full_only"});
 expect(policy).toEqual(original);
 // A stale mode value is inert: the contract, not the config, owns the mode.
 for(const mode of ["adaptive","full_on_structural_rework","single_round"])expect(resolveTrustedReviewRoute({stages:{"code-phase":{initial:["codex/owned"]},"terminal":{initial:["codex/owned"],mode}}},"build-code",null,null,"terminal")).toEqual({initial:["codex/owned"],mode:"single_round"});
 expect(()=>resolveTrustedReviewRoute(policy,"build-code",null,null,"unknown")).toThrow();
});

it("reads current contract routes without rewriting the host bytes",()=>{
 const {hostConfig}=configuredRoot(),host=JSON.parse(readFileSync(hostConfig,'utf8'));
 host.wh_review={version:2,stages:{'code-phase':{initial:['codex'],mode:'full_only'},terminal:{initial:['codex'],mode:'single_round'}}};
 writeFileSync(hostConfig,JSON.stringify(host));const before=readFileSync(hostConfig);
 const loaded=loadTrustedThirdReviewConfig({hostConfigPath:hostConfig,requestedStage:'build-code'});
 expect(resolveTrustedReviewRoute(loaded.whReview,'build-code',null,null,'terminal')).toMatchObject({initial:['codex'],mode:'single_round'});
 expect(resolveTrustedReviewRoute(loaded.whReview,'build-code',null,null,'phase')).toMatchObject({initial:['codex'],mode:'full_only'});
 expect(Object.keys(loaded.whReview.stages).sort()).toEqual(['code-phase','terminal']);
 expect(readFileSync(hostConfig)).toEqual(before);
});

it("refuses a retired request identity and unknown host keys while preserving the host bytes",()=>{
 const {hostConfig}=configuredRoot(),host=JSON.parse(readFileSync(hostConfig,'utf8'));
 host.wh_review={version:2,stages:{'code-phase':{initial:['codex'],mode:'full_only'},terminal:{initial:['codex'],mode:'single_round'}}};
 writeFileSync(hostConfig,JSON.stringify(host));const original=readFileSync(hostConfig);
 expect(()=>loadTrustedThirdReviewConfig({hostConfigPath:hostConfig,requestedStage:'verify-code'})).toThrow(/unsupported|retired|unknown review stage/);
 expect(()=>resolveTrustedReviewRoute({stages:{}},'verify-code')).toThrow(/unknown review stage/);
 host.wh_review.stages['unknown-stage']={initial:['codex'],mode:'single_round'};writeFileSync(hostConfig,JSON.stringify(host));const unknown=readFileSync(hostConfig);
 expect(()=>loadTrustedThirdReviewConfig({hostConfigPath:hostConfig,requestedStage:'build-code'})).toThrow(/unknown-stage.*unsupported/);
 expect(readFileSync(hostConfig)).toEqual(unknown);
 writeFileSync(hostConfig,original);
});

it("does not substitute one contract route when the requested current route is absent",()=>{
 const {hostConfig}=configuredRoot(),host=JSON.parse(readFileSync(hostConfig,'utf8'));
 host.wh_review={version:2,stages:{terminal:{initial:['codex'],mode:'single_round'}}};
 writeFileSync(hostConfig,JSON.stringify(host));const before=readFileSync(hostConfig);
 const loaded=loadTrustedThirdReviewConfig({hostConfigPath:hostConfig,requestedStage:'build-code'});
 expect(resolveTrustedReviewRoute(loaded.whReview,'build-code',null,null,'phase')).toBe(null);
 expect(resolveTrustedReviewRoute(loaded.whReview,'build-code',null,null,'terminal')).toMatchObject({initial:['codex']});
 expect(readFileSync(hostConfig)).toEqual(before);
});
