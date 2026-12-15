import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { recordSimpleReviewRequest } from "../../../../runtime/review/review-record-route.mjs";
import { runSimpleReview } from "../simple-review-runner.mjs";

const roots = [];
afterEach(() => { while (roots.length) rmSync(roots.pop(), { recursive: true, force: true }); });

function providerSelectionFor(providers) {
  return {
    providers: [...providers],
    provider_identities: Object.fromEntries(providers.map((provider, index) => [provider, {
      source_id: `budget-source-${index}`,
      config_id: `budget-config-${index}`,
    }])),
    provider_models: Object.fromEntries(providers.map((provider, index) => [provider, `budget-model-${index}`])),
  };
}

// A managed broker that never reaches a terminal state: this is the exact
// shape the end-to-end planning walk hit (four providers, no semantic result,
// the CLI stayed alive). The provider members deliberately carry health and
// last-progress facts so the test can prove they survive the local stop.
function hangingManagedBroker(providers, { members = null } = {}) {
  const attachmentRoot = realpathSync(mkdtempSync(join(tmpdir(), "wh-review-managed-budget-")));
  roots.push(attachmentRoot);
  const runtimeId = "runtime-managed-budget";
  const calls = { start: 0, status: 0, cancel: 0 };
  let started = null;
  const client = {
    async startManaged({ requestId, materials }) {
      calls.start += 1;
      started = { requestId, materialId: materials.materialId };
      return { request_id: requestId, runtime_id: runtimeId, state: "running", material_id: materials.materialId };
    },
    async statusManaged() {
      calls.status += 1;
      return {
        request_id: started.requestId, runtime_id: runtimeId, state: "running", material_id: started.materialId,
        providers: members ? members(calls.status) : providers.map((provider, index) => ({
          provider, status: "running", error: null, last_progress_at_ms: 100 + index,
        })),
      };
    },
    async cancelManaged() {
      calls.cancel += 1;
      return { request_id: started.requestId, runtime_id: runtimeId, material_id: started.materialId };
    },
  };
  const dependencies = {
    loadConfig: () => ({ whReview: {}, config: "/unused/config.json", attachmentRoot, command: ["unused"] }),
    resolveRoute: () => ({ initial: [...providers], mode: "single_round" }),
    selectProviders: () => providerSelectionFor(providers),
    managedStatusPollMs: 1,
    client,
  };
  return { dependencies, calls, runtimeId, attachmentRoot };
}

function reviewInput() {
  return { stage: "build-code", host_provider: "codex", materials: { implementation: "current bytes" } };
}

describe("managed review host budget", () => {
  it("ends a never-terminal managed wait at the total budget and records the unfinished providers as cancelled", async () => {
    const fixture = hangingManagedBroker(["model-a", "model-b"]);
    const startedAt = Date.now();
    const result = await runSimpleReview(reviewInput(), {
      ...fixture.dependencies,
      managedProviderTimeoutMs: 60_000,
      managedTotalBudgetMs: 40,
    });
    const elapsed = Date.now() - startedAt;

    // The CLI must come back on its own; no SIGTERM or external kill.
    expect(elapsed).toBeLessThan(2_000);
    expect(fixture.calls.cancel).toBe(1);
    expect(result).toMatchObject({
      status: "unavailable",
      outcome: "unavailable",
      error: { code: "REVIEW_TOTAL_BUDGET_EXCEEDED" },
      findings: [],
    });
    expect(result.provider_results.map((member) => member.status)).toEqual(["cancelled", "cancelled"]);
    expect(result.provider_results.map((member) => member.error.code)).toEqual([
      "REVIEW_TOTAL_BUDGET_EXCEEDED",
      "REVIEW_TOTAL_BUDGET_EXCEEDED",
    ]);
    // Last observed member facts and trusted identity stay attached; no
    // provider is upgraded to completed and no output/ref is invented.
    expect(result.provider_results[0]).toMatchObject({
      provider: "model-a",
      last_progress_at_ms: 100,
      identity: {
        provider: "model-a", adapter: "model-a",
        source_id: "budget-source-0", config_id: "budget-config-0", model: "budget-model-0",
      },
    });
    expect(result.provider_results[0]).not.toHaveProperty("raw_output_ref");
    expect(result.provider_results[0]).not.toHaveProperty("output");
  }, 5_000);

  it("cancels only the provider that exceeds its own window and keeps the completed sibling result", async () => {
    const fixture = hangingManagedBroker(["model-a", "model-b"], {
      members: () => [
        {
          provider: "model-a", status: "completed", error: null, output: JSON.stringify({ findings: [] }),
          timing: { started_at_ms: 1, completed_at_ms: 2, duration_ms: 1 }, usage: null,
        },
        { provider: "model-b", status: "running", error: null, last_progress_at_ms: 222 },
      ],
    });
    const result = await runSimpleReview(reviewInput(), {
      ...fixture.dependencies,
      managedProviderTimeoutMs: 40,
      managedTotalBudgetMs: 60_000,
    });

    expect(fixture.calls.cancel).toBe(1);
    expect(result).toMatchObject({
      status: "available-with-failures",
      outcome: "partial",
      error: { code: "REVIEW_PROVIDER_TIMEOUT" },
    });
    expect(result.provider_results[0]).toMatchObject({
      provider: "model-a", status: "completed", parse_outcome: "ok",
      identity: { source_id: "budget-source-0", config_id: "budget-config-0" },
    });
    expect(result.provider_results[1]).toMatchObject({
      provider: "model-b", status: "cancelled", last_progress_at_ms: 222,
      error: { code: "REVIEW_PROVIDER_TIMEOUT" },
    });
    // The completed provider's real findings surface (an empty result here),
    // while the timed-out provider contributes no finding.
    expect(result.findings).toEqual([]);
  }, 5_000);

  it("bounds a status call that never answers instead of waiting for it", async () => {
    const fixture = hangingManagedBroker(["model-a"]);
    let statusCalls = 0;
    fixture.dependencies.client.statusManaged = async () => {
      statusCalls += 1;
      return new Promise(() => {});
    };
    const startedAt = Date.now();
    const result = await runSimpleReview(reviewInput(), {
      ...fixture.dependencies,
      managedProviderTimeoutMs: 60_000,
      managedTotalBudgetMs: 50,
    });
    const elapsed = Date.now() - startedAt;

    expect(elapsed).toBeLessThan(2_000);
    expect(statusCalls).toBe(1);
    expect(fixture.calls.cancel).toBe(1);
    expect(result).toMatchObject({
      status: "unavailable",
      error: { code: "REVIEW_TOTAL_BUDGET_EXCEEDED" },
    });
    expect(result.provider_results.map((member) => member.status)).toEqual(["cancelled"]);
  }, 5_000);

  it("writes the real review record as unavailable when the budget stops the managed wait", async () => {
    const fixture = hangingManagedBroker(["model-a", "model-b"]);
    const taskDir = realpathSync(mkdtempSync(join(tmpdir(), "wh-review-managed-budget-task-")));
    roots.push(taskDir);
    writeFileSync(join(taskDir, "task.json"), JSON.stringify({ task_id: "managed-budget-fixture", activation_cohort: "post" }));
    const record = await recordSimpleReviewRequest({
      taskDir,
      request: {
        stage: "build-code", review_scope: "phase", subject_kind: "phase", phase_id: "P5",
        materials: { approved_spec: "approved spec", acceptance_criteria: "acceptance criteria", test_evidence: "test evidence" },
      },
      runRound: (request) => runSimpleReview(request, {
        ...fixture.dependencies,
        managedProviderTimeoutMs: 60_000,
        managedTotalBudgetMs: 40,
      }),
    });

    expect(record.status).toBe("unavailable");
    expect(record.result_ref).toMatch(/^quality\/reviews\/\d{4}-\d{2}-\d{2}-\d{3}-build-code-phase-p5\.json$/);
    const saved = JSON.parse(readFileSync(record.path, "utf8"));
    expect(saved).toMatchObject({
      status: "unavailable",
      stage: "build-code",
      review_scope: "phase",
      phase_id: "P5",
      outcome: "unavailable",
      error: { code: "REVIEW_TOTAL_BUDGET_EXCEEDED" },
      findings: [],
    });
    expect(saved.provider_results.map((member) => member.status)).toEqual(["cancelled", "cancelled"]);
    expect(saved.provider_results[0]).toMatchObject({
      provider: "model-a",
      last_progress_at_ms: 100,
      error: { code: "REVIEW_TOTAL_BUDGET_EXCEEDED" },
      identity: { provider: "model-a", adapter: "model-a", source_id: "budget-source-0", config_id: "budget-config-0" },
    });
    expect(saved.provider_results[0]).not.toHaveProperty("output");
  }, 5_000);

  it("rejects a non-positive host budget instead of silently disabling the bound", async () => {
    const fixture = hangingManagedBroker(["model-a"]);
    await expect(runSimpleReview(reviewInput(), { ...fixture.dependencies, managedTotalBudgetMs: 0 }))
      .rejects.toThrow(/managedTotalBudgetMs/);
    await expect(runSimpleReview(reviewInput(), { ...fixture.dependencies, managedProviderTimeoutMs: -1 }))
      .rejects.toThrow(/managedProviderTimeoutMs/);
    expect(fixture.calls.start).toBe(0);
  }, 5_000);
});
