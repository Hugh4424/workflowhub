// ORACLE-WH-REVIEW-AUTODISPATCH — 一次派发动作的两条硬修正锁。
//
// 对象是 `skills/wh-review/scripts/dispatch-review.mjs` 的真实导出与
// `skills/wh-review/` 的合同字节。本文件只判四件事：
//  1. 一次调用能自动跑异源（mock），同源与异源都在时才算 complete；
//  2. 缺同源时返回 blocked，异源仍自动跑过，且不写通过；
//  3. 缺异源时返回 blocked，且不启动异源；
//  4. wh-review 的入口与代码合同不含独立测试职责，测试明确归 run-phase。
// 每个正向断言都配坏例，证明它不是恒真。
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { dispatchReview, precheckMaterials, REVIEW_POINTS } from "../../skills/wh-review/scripts/dispatch-review.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SKILL_DIR = resolve(ROOT, "skills/wh-review");
const TEMPS = [];
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

function tempTask() {
  const root = mkdtempSync(join(tmpdir(), "wh-review-autodispatch-"));
  TEMPS.push(root);
  return root;
}

function writeTaskFile(taskDir, rel, text) {
  const path = join(taskDir, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, "utf8");
  return path;
}

const DOC_MATERIALS = Object.fromEntries(REVIEW_POINTS.direction.requiredMaterials.map((key) => [key, `direction/${key}`]));
const EXECUTION_FILES = { ref: "quality/evidence/execution-result.json", sha256: "a".repeat(64) };
const CODE_MATERIALS = Object.fromEntries(REVIEW_POINTS["run-phase"].requiredMaterials.map((key) => [
  key, key === "execution_files" ? EXECUTION_FILES : `code/${key}`,
]));

// Contract-keyed provider routes. Each list is deliberately different so a
// route that reads the wrong contract cannot pass the assertions below.
const CONTRACT_PROVIDERS = {
  direction: ["kimi/pro", "codex/medium"],
  detail: ["pi/flash"],
  "spec-maker": ["kimi/pro", "codex/pro", "antigravity/medium"],
  "task-maker": ["pi/flash", "codex/pro"],
  "code-phase": ["kimi/flash", "codex/medium"],
  terminal: ["kimi/pro", "codex/medium"],
};
const PROVIDER_UNIVERSE = [...new Set([...Object.values(CONTRACT_PROVIDERS).flat(), "claude-code/legacy"])];

function writeFullHostConfig(taskDir, trusted) {
  return writeTaskFile(taskDir, "host/config.json", JSON.stringify({
    third_review: { command: trusted.command, config: trusted.config, attachment_root: trusted.attachmentRoot },
    wh_review: trusted.whReview,
  }, null, 2));
}

function writeHostReviewConfig(taskDir, stages) {
  return writeTaskFile(taskDir, "host/workflowhub-config.json", JSON.stringify({
    wh_review: { version: 2, stages: Object.fromEntries(Object.entries(stages).map(([contract, providers]) => [contract, { initial: providers }])) },
  }, null, 2));
}

// A fake third-review that reports exactly the providers it was asked for. It
// reads `provider_allowlist` (v2/v3) before `config.tiers`, so a run that does
// not hand over the contract list falls back to the fixture tier and fails the
// conformance assertions.
const FAKE_THIRD_REVIEW = [
  'import { readFileSync } from "node:fs";',
  'const args = process.argv.slice(2);',
  'const value = (name) => { const prefix = "--" + name + "="; const hit = args.find((arg) => arg.startsWith(prefix)); return hit === undefined ? null : hit.slice(prefix.length); };',
  'const request = JSON.parse(readFileSync(value("request"), "utf8"));',
  'const config = JSON.parse(readFileSync(value("config"), "utf8"));',
  'const providers = Array.isArray(request.provider_allowlist) && request.provider_allowlist.length > 0 ? [...request.provider_allowlist] : config.tiers.flat();',
  'const members = providers.map((provider) => ({ provider, status: "completed", raw_output_ref: "raw/" + provider.replaceAll("/", "-") + ".txt" }));',
  'for (const extra of request.drift_providers ?? []) members.push({ provider: extra, status: "completed", raw_output_ref: "raw/drift.txt" });',
  'process.stdout.write(JSON.stringify({ status: "available", outcome: "completed", providers: members }) + "\\n");',
].join("\n");

function fakeThirdReview(taskDir) {
  const path = writeTaskFile(taskDir, "fake-third-review.mjs", `${FAKE_THIRD_REVIEW}\n`);
  const brokerConfig = writeTaskFile(taskDir, "fake-3rd-review-config.json", JSON.stringify({
    version: 4,
    runtime: { root: join(taskDir, "runtime") },
    attachment_roots: [{ root: join(taskDir, "packets"), sources: [".wh-review-packets"] }],
    // The fixture tier is outside every contract list. A run that lets
    // third-review choose from tiers reports it and must fail conformance.
    tiers: [["claude-code/legacy"]],
    providers: Object.fromEntries(PROVIDER_UNIVERSE.map((id) => [id, {
      enabled: true, command: process.execPath, model: `model/${id.replace("/", "-")}`,
    }])),
  }, null, 2));
  mkdirSync(join(taskDir, "packets"), { recursive: true });
  return {
    command: [process.execPath, path],
    config: brokerConfig,
    attachmentRoot: join(taskDir, "packets"),
    whReview: {
      version: 2,
      stages: Object.fromEntries(Object.entries(CONTRACT_PROVIDERS).map(([contract, providers]) => [contract, { initial: providers }])),
    },
  };
}

function mockHetero(calls, overrides = {}) {
  return async (request, context) => {
    calls.push({ request, context });
    return {
      status: "available",
      ok: true,
      exit_code: 0,
      declared_status: "available",
      originals: [{ source: "third-review:kimi", status: "completed", ref: "raw/kimi-output.txt" }],
      providers: [{ source: "kimi", status: "completed", ref: "raw/kimi-output.txt" }],
      ...overrides,
    };
  };
}

afterEach(() => {
  for (const root of TEMPS.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("wh-review 一次派发动作：自动异源与阻塞", () => {
  it("一次调用自动跑异源，回传逐路原件，同源与异源齐时才 complete", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "# 同源回件\n\n走到第 3 步，停在「缺消费者」这一句。\n");
    const calls = [];
    const request = {
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { request: "packet/request.json" },
      same_source: {
        result_refs: ["quality/reviews/same-source-r1.md"],
        brief: { goal: "判方向能否产生用户结果", boundary: "只读大纲与原始需求", input_refs: "packet/", checkable_result: "六项回件" },
      },
    };
    const result = await dispatchReview(request, { taskDir, outDir, runHetero: mockHetero(calls) });

    expect(calls).toHaveLength(1);
    expect(result.status).toBe("complete");
    expect(result.reviewed).toBe(true);
    expect(result.missing).toEqual([]);
    expect(result.hetero_path).toBe("third-review");
    expect(result.hetero.status).toBe("available");
    expect(result.hetero.originals).toEqual([{ source: "third-review:kimi", status: "completed", ref: "raw/kimi-output.txt" }]);
    expect(result.same_source.originals).toEqual([{ ref: "quality/reviews/same-source-r1.md", status: "present" }]);
    expect(result.brief_template).toContain("判方向能否产生用户结果");
    expect(result.brief_template).toContain("contracts/make-decision-direction.md");
    expect(result.brief_template).toContain("由 run-phase 单独派测试子代理");
    expect(JSON.stringify(result)).not.toContain("已审");
    expect(existsSync(join(outDir, "same-source-brief.md"))).toBe(true);
    expect(existsSync(join(outDir, "dispatch-result.json"))).toBe(true);

    // 负向控制：拿掉同源原件，同一检查必须阻塞。
    const missingSame = await dispatchReview({ ...request, same_source: { result_refs: [] } }, { taskDir, runHetero: mockHetero([]) });
    expect(missingSame.status).toBe("blocked");
    expect(missingSame.missing).toContain("same_source");
  });

  it("闭路调用带 recorded_ref 时不再重跑异源，两路齐才 complete", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", "{\"request\":{\"stage\":\"make-decision\",\"review_track\":\"direction\",\"materials\":{}}}\n");
    const calls = [];
    const first = await dispatchReview(
      { review_point: "direction", materials: DOC_MATERIALS, hetero: { request: "packet/request.json" } },
      { taskDir, outDir, runHetero: mockHetero(calls) },
    );
    expect(first.status).toBe("blocked");
    expect(first.missing).toContain("same_source");
    expect(existsSync(join(outDir, "hetero-result.json"))).toBe(true);

    const closing = await dispatchReview(
      {
        review_point: "direction",
        materials: DOC_MATERIALS,
        hetero: { recorded_ref: "out/hetero-result.json" },
        same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
      },
      { taskDir, runHetero: async () => { throw new Error("recorded hetero must not be rerun"); } },
    );
    expect(calls).toHaveLength(1);
    expect(closing.status).toBe("complete");
    expect(closing.hetero.recorded).toBe(true);
    expect(closing.hetero.originals).toEqual([{ source: "recorded_hetero", status: "available", ref: "out/hetero-result.json" }]);
  });

  it("默认代码面真跑子进程：假 OCR 入口的 result_ref 回传为原件", async () => {
    const taskDir = tempTask();
    const hostPath = writeHostReviewConfig(taskDir, { "code-phase": CONTRACT_PROVIDERS["code-phase"] });
    writeTaskFile(taskDir, "tools/cli/stage-runtime.mjs", `process.stdout.write(JSON.stringify({status:"recorded", result_ref:"quality/reviews/ocr.json"})+"\\n");\n`);
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", materials: CODE_MATERIALS } }));
    writeTaskFile(taskDir, "quality/reviews/standards.md", "Standards 原件\n");
    writeTaskFile(taskDir, "quality/reviews/spec.md", "Spec 原件\n");
    const result = await dispatchReview(
      {
        review_point: "run-phase",
        materials: CODE_MATERIALS,
        hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
        same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
      },
      { taskDir, cwd: taskDir, hostConfigPath: hostPath },
    );
    expect(result.status).toBe("complete");
    expect(result.hetero.status).toBe("available");
    expect(result.hetero.originals.some((original) => original.ref === "quality/reviews/ocr.json")).toBe(true);
  });

  it("缺同源仍自动跑异源，但返回 blocked；代码面至少两路同源", async () => {
    const taskDir = tempTask();
    writeTaskFile(taskDir, "quality/reviews/standards-r1.md", "Standards 原件\n");
    writeTaskFile(taskDir, "code/input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", materials: CODE_MATERIALS } }));
    const calls = [];
    const request = {
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "code/input.json" },
      same_source: { result_refs: ["quality/reviews/standards-r1.md"] },
    };
    const result = await dispatchReview(request, { taskDir, runHetero: mockHetero(calls) });

    expect(calls).toHaveLength(1);
    expect(result.status).toBe("blocked");
    expect(result.reviewed).toBe(false);
    expect(result.missing).toContain("same_source");
    expect(result.same_source.required_axes).toBe(2);
    expect(result.same_source.present_axes).toBe(1);
    expect(result.hetero.status).toBe("available");
  });

  it("缺异源时返回 blocked，且不启动异源", async () => {
    const taskDir = tempTask();
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    const calls = [];
    const request = {
      review_point: "direction",
      materials: DOC_MATERIALS,
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    };
    const result = await dispatchReview(request, { taskDir, runHetero: mockHetero(calls) });

    expect(calls).toHaveLength(0);
    expect(result.status).toBe("blocked");
    expect(result.reviewed).toBe(false);
    expect(result.missing).toContain("hetero");
    expect(result.hetero.status).toBe("missing");
    expect(result.hetero.code).toBe("HETERO_INPUT_MISSING");
    expect(JSON.stringify(result)).not.toContain("已审");
  });

  it("缺必填材料键时在派发前阻塞，不建包也不动异源", async () => {
    const taskDir = tempTask();
    const calls = [];
    const precheck = precheckMaterials("spec-maker", { unit_material: "x" });
    expect(precheck.ok).toBe(false);
    expect(precheck.code).toBe("MATERIAL_INCOMPLETE");
    expect(precheck.missing).toContain("principle_source");

    const result = await dispatchReview(
      { review_point: "spec-maker", materials: { unit_material: "x" }, hetero: { request: "packet/request.json" } },
      { taskDir, runHetero: mockHetero(calls) },
    );
    expect(calls).toHaveLength(0);
    expect(result.status).toBe("blocked");
    expect(result.code).toBe("MATERIAL_INCOMPLETE");
    expect(result.hetero.status).toBe("not_run");
    expect(result.missing).toContain("material:principle_source");
  });
});

describe("wh-review 不含独立测试职责（2026-12-14 修正 1）", () => {
  const read = (rel) => readFileSync(resolve(SKILL_DIR, rel), "utf8");

  it("入口与两份代码合同都不再分派独立测试，测试明确归 run-phase", () => {
    const entry = read("SKILL.md");
    expect(entry).not.toContain("独立测试");
    expect(entry).toContain("由 run-phase 单独派测试子代理");
    expect(entry).toContain("wh-review 不代跑、不重复");
    expect(entry).toContain("dispatch-review.mjs");
    expect(entry).toContain("只调这一个");

    for (const rel of ["contracts/build-code-phase.md", "contracts/build-code-terminal.md"]) {
      const body = read(rel);
      expect(body, `${rel} 仍分派独立测试`).not.toContain("独立测试");
      expect(body, `${rel} 缺测试归属`).toContain("由 run-phase 单独派测试子代理");
      expect(body, `${rel} 缺不代跑口径`).toContain("wh-review 不代跑、不重复");
    }
  });

  it("负向控制：把独立测试职责塞回合同，同一检查必须报错", () => {
    const mutated = read("contracts/build-code-phase.md").replace("测试不在本合同", "实现就绪的代码另派独立测试；测试不在本合同");
    expect(mutated).toContain("独立测试");
    expect(mutated.includes("由 run-phase 单独派测试子代理")).toBe(true);
    // 检查口径是「不得出现独立测试」，坏例证明该口径会命中。
    expect(mutated.split("独立测试").length - 1).toBeGreaterThan(0);
  });
});

// ORACLE: provider selection is owned by the host config contract route, not by
// the executor. These cases pin the mapping for both faces and the failure mode
// for a provider that answers outside the declared list.
describe("wh-review 异源 provider 按 wh_review.stages.<合同名> 选择", () => {
  const packetRequest = (extra = {}) => JSON.stringify({
    version: 4,
    host_provider: "codex",
    required_result_protocol: "workflowhub-result.v3",
    provider_allowlist: ["claude-code/legacy"],
    prompt: "review",
    ...extra,
  });
  const docMaterials = (reviewPoint) => reviewPoint === "direction"
    ? DOC_MATERIALS
    : Object.fromEntries(REVIEW_POINTS[reviewPoint].requiredMaterials.map((key) => [
      key, key === "execution_files" ? EXECUTION_FILES : `${reviewPoint}/${key}`,
    ]));

  it.each([
    ["direction", "direction"],
    ["detail", "detail"],
    ["spec-maker", "spec-maker"],
    ["task-maker", "task-maker"],
  ])("%s 文档审取 wh_review.stages.%s.initial，不取 third-review 自己的 tier", async (reviewPoint, contract) => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", packetRequest());
    const trusted = fakeThirdReview(taskDir);
    const result = await dispatchReview({
      review_point: reviewPoint,
      materials: docMaterials(reviewPoint),
      hetero: { request: "packet/request.json" },
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    }, { taskDir, outDir, trustedConfig: trusted });

    expect(result.status).toBe("complete");
    expect(result.reviewed).toBe(true);
    expect(result.hetero.provider_source).toBe(`wh_review.stages.${contract}`);
    const selection = result.hetero.provider_selection;
    expect(selection.providers).toEqual(CONTRACT_PROVIDERS[contract]);
    expect(selection.dispatched).toEqual(CONTRACT_PROVIDERS[contract]);
    expect(selection.returned).toEqual(CONTRACT_PROVIDERS[contract]);
    expect(selection.conforms).toBe(true);
    expect(selection.unexpected).toEqual([]);
    // Both third-review inputs carry the list; the request allowlist overrides
    // the wrong allowlist the packet arrived with.
    expect(selection.transport).toEqual(["config.tiers", "request.provider_allowlist"]);
    const derivedConfig = JSON.parse(readFileSync(join(outDir, "hetero-third-review.config.json"), "utf8"));
    expect(derivedConfig.tiers).toEqual([CONTRACT_PROVIDERS[contract]]);
    const derivedRequest = JSON.parse(readFileSync(join(outDir, "hetero-third-review.request.json"), "utf8"));
    expect(derivedRequest.provider_allowlist).toEqual(CONTRACT_PROVIDERS[contract]);
    const receipt = JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8"));
    expect(receipt.provider_source).toBe(`wh_review.stages.${contract}`);
    expect(receipt.provider_selection.returned).toEqual(CONTRACT_PROVIDERS[contract]);
  });

  it("默认 loader 读合同路由：不注入 trustedConfig 也能按 direction 列表派发", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", packetRequest());
    const trusted = fakeThirdReview(taskDir);
    const hostPath = writeFullHostConfig(taskDir, trusted);
    const result = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { request: "packet/request.json" },
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    }, { taskDir, outDir, hostConfigPath: hostPath });

    expect(result.status).toBe("complete");
    expect(result.hetero.provider_source).toBe("wh_review.stages.direction");
    expect(result.hetero.provider_selection.returned).toEqual(CONTRACT_PROVIDERS.direction);
  });

  it("返回列表外的 provider 记 provider_not_in_stage_config，且不判 complete", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", packetRequest({ drift_providers: ["ghost/max"] }));
    const trusted = fakeThirdReview(taskDir);
    const result = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { request: "packet/request.json" },
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    }, { taskDir, outDir, trustedConfig: trusted });

    expect(result.status).toBe("blocked");
    expect(result.reviewed).toBe(false);
    expect(result.missing).toContain("hetero");
    expect(result.hetero.status).toBe("unavailable");
    expect(result.hetero.code).toBe("provider_not_in_stage_config");
    expect(result.hetero.provider_selection.conforms).toBe(false);
    expect(result.hetero.provider_selection.unexpected).toEqual(["ghost/max"]);
    expect(result.hetero.error).toContain("ghost/max");
    const receipt = JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8"));
    expect(receipt.provider_selection.conforms).toBe(false);
    expect(receipt.provider_selection.unexpected).toEqual(["ghost/max"]);
  });

  it("合同没有配置 provider 列表时记 STAGE_ROUTE_MISSING，不回退第三方 tier", async () => {
    const taskDir = tempTask();
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", packetRequest());
    const trusted = fakeThirdReview(taskDir);
    delete trusted.whReview.stages.direction;
    const result = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { request: "packet/request.json" },
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    }, { taskDir, trustedConfig: trusted });
    expect(result.status).toBe("blocked");
    expect(result.hetero.code).toBe("STAGE_ROUTE_MISSING");
  });

  const ocrEntry = (providers) => [
    'process.stdout.write(JSON.stringify({status:"recorded", result_ref:"quality/reviews/ocr.json", provider_results:[',
    providers.map((provider) => `{provider:${JSON.stringify(provider)},status:"completed",raw_output:"{}"}`).join(","),
    ']})+"\\n");',
  ].join("");

  it.each([
    ["run-phase", "code-phase"],
    ["terminal", "terminal"],
  ])("%s 代码审取 wh_review.stages.%s.initial", async (reviewPoint, contract) => {
    const taskDir = tempTask();
    const providers = CONTRACT_PROVIDERS[contract];
    const materials = docMaterials(reviewPoint);
    writeTaskFile(taskDir, "tools/cli/stage-runtime.mjs", ocrEntry(providers));
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: reviewPoint === "terminal" ? "terminal" : "phase", materials } }));
    writeTaskFile(taskDir, "quality/reviews/standards.md", "Standards 原件\n");
    writeTaskFile(taskDir, "quality/reviews/spec.md", "Spec 原件\n");
    const hostPath = writeHostReviewConfig(taskDir, CONTRACT_PROVIDERS);
    const result = await dispatchReview({
      review_point: reviewPoint,
      materials,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, cwd: taskDir, hostConfigPath: hostPath });

    expect(result.status).toBe("complete");
    expect(result.hetero.provider_source).toBe(`wh_review.stages.${contract}`);
    expect(result.hetero.provider_selection.returned).toEqual(providers);
    expect(result.hetero.provider_selection.conforms).toBe(true);
  });

  it("OCR 返回合同列表外的 provider 记 provider_not_in_stage_config", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "tools/cli/stage-runtime.mjs", ocrEntry(["ghost/max"]));
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", materials: CODE_MATERIALS } }));
    writeTaskFile(taskDir, "quality/reviews/standards.md", "Standards 原件\n");
    writeTaskFile(taskDir, "quality/reviews/spec.md", "Spec 原件\n");
    const hostPath = writeHostReviewConfig(taskDir, CONTRACT_PROVIDERS);
    const result = await dispatchReview({
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, outDir, cwd: taskDir, hostConfigPath: hostPath });

    expect(result.status).toBe("blocked");
    expect(result.hetero.code).toBe("provider_not_in_stage_config");
    expect(result.hetero.provider_selection.unexpected).toEqual(["ghost/max"]);
    expect(result.hetero.provider_source).toBe("wh_review.stages.code-phase");
    const receipt = JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8"));
    expect(receipt.provider_selection.conforms).toBe(false);
  });
});

describe("P2 fix-window: 派发对象与冻结输入绑定", () => {
  const directionInput = () => "{\"request\":{\"stage\":\"make-decision\",\"review_track\":\"direction\",\"materials\":{}}}\n";

  it("代码面 hetero.task_path 相对路径按 taskDir 解析后传给 OCR 入口", async () => {
    const taskDir = tempTask();
    const providers = CONTRACT_PROVIDERS["code-phase"];
    const argsOut = join(taskDir, "args.json");
    const script = `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(argsOut)}, JSON.stringify(process.argv.slice(2)));\n`
      + `process.stdout.write(JSON.stringify({status:"recorded", result_ref:"quality/reviews/ocr.json", provider_results:[`
      + providers.map((provider) => `{provider:${JSON.stringify(provider)},status:"completed"}`).join(",")
      + `]})+"\\n");\n`;
    writeTaskFile(taskDir, "tools/cli/stage-runtime.mjs", script);
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", materials: CODE_MATERIALS } }));
    writeTaskFile(taskDir, "quality/reviews/standards.md", "Standards 原件\n");
    writeTaskFile(taskDir, "quality/reviews/spec.md", "Spec 原件\n");
    const hostPath = writeHostReviewConfig(taskDir, CONTRACT_PROVIDERS);
    const result = await dispatchReview({
      review_point: "run-phase",
      materials: CODE_MATERIALS,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: "relative-task-root" },
      same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
    }, { taskDir, cwd: taskDir, hostConfigPath: hostPath });
    expect(result.status).toBe("complete");
    const args = JSON.parse(readFileSync(argsOut, "utf8"));
    expect(args[args.indexOf("--task-path") + 1]).toBe(join(taskDir, "relative-task-root"));
  });

  it("recorded_ref 绑定同一请求、材料与冻结输入；错版、改字节或未绑定回件不冒覆盖", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    const sameSource = { result_refs: ["quality/reviews/same-source-r1.md"] };
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", directionInput());
    const first = await dispatchReview(
      { review_point: "direction", materials: DOC_MATERIALS, hetero: { request: "packet/request.json" } },
      { taskDir, outDir, runHetero: mockHetero([]) },
    );
    expect(first.status).toBe("blocked");
    const recordedPath = join(outDir, "hetero-result.json");
    const recordedBinding = JSON.parse(readFileSync(recordedPath, "utf8")).request_binding;
    expect(recordedBinding.material_manifest).toBeTruthy();
    expect(recordedBinding.material_id).toBe(recordedBinding.material_manifest.material_id);
    const mustNotRerun = async () => { throw new Error("recorded hetero must not be rerun"); };

    const wrongMaterials = await dispatchReview({
      review_point: "direction",
      materials: { ...DOC_MATERIALS, raw_requirement: "different request" },
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: sameSource,
    }, { taskDir, runHetero: mustNotRerun });
    expect(wrongMaterials.status).toBe("blocked");
    expect(wrongMaterials.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    writeTaskFile(taskDir, "packet/request.json", `${directionInput()}changed\n`);
    const changedInput = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: sameSource,
    }, { taskDir, runHetero: mustNotRerun });
    expect(changedInput.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    const legacy = JSON.parse(readFileSync(recordedPath, "utf8"));
    delete legacy.request_binding;
    writeTaskFile(taskDir, "out/legacy-hetero.json", JSON.stringify(legacy));
    const unbound = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { recorded_ref: "out/legacy-hetero.json" },
      same_source: sameSource,
    }, { taskDir, runHetero: mustNotRerun });
    expect(unbound.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    writeTaskFile(taskDir, "packet/request.json", directionInput());
    const closing = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: sameSource,
    }, { taskDir, runHetero: mustNotRerun });
    expect(closing.status).toBe("complete");
    expect(closing.hetero.recorded).toBe(true);
  });

  it("代码面外层预检与 hetero.input 材料不一致时不派 provider", async () => {
    for (const innerMaterials of [
      (({ execution_files: _drop, ...rest }) => rest)(CODE_MATERIALS),
      { ...CODE_MATERIALS, execution_files: { ref: "quality/evidence/other.json", sha256: "b".repeat(64) } },
      (({ consumers: _drop, ...rest }) => rest)(CODE_MATERIALS),
    ]) {
      const taskDir = tempTask();
      const calls = [];
      writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", materials: innerMaterials } }));
      const result = await dispatchReview({
        review_point: "run-phase",
        materials: CODE_MATERIALS,
        hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: "task" },
        same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
      }, { taskDir, runHetero: mockHetero(calls) });
      expect(result.status).toBe("blocked");
      expect(result.code).toBe("HETERO_INPUT_MISMATCH");
      expect(calls).toHaveLength(0);
    }
  });
});

describe("P2 R1-fix: 内外材料、S0 与结果身份绑定", () => {
  const terminalMaterials = () => Object.fromEntries(REVIEW_POINTS.terminal.requiredMaterials.map((key) => [key, `terminal/${key}`]));

  it("内外材料整套一致，且 stage/review_scope/phase_id 匹配审查点", async () => {
    const cases = [
      ["run-phase", CODE_MATERIALS, { stage: "build-code", review_scope: "phase", phase_id: "P1", surface: "code", materials: { ...CODE_MATERIALS, acceptance_criteria: "different acceptance" } }],
      ["run-phase", CODE_MATERIALS, { stage: "build-code", review_scope: "phase", phase_id: "P1", surface: "code", materials: { ...CODE_MATERIALS, test_context: "extra inner key" } }],
      ["run-phase", CODE_MATERIALS, { stage: "build-code", review_scope: "terminal", phase_id: null, surface: "code", materials: CODE_MATERIALS }],
      ["run-phase", CODE_MATERIALS, { stage: "make-decision", review_scope: "phase", phase_id: "P1", surface: "code", materials: CODE_MATERIALS }],
      ["terminal", terminalMaterials(), { stage: "build-code", review_scope: "phase", phase_id: null, surface: "code", materials: terminalMaterials() }],
      ["terminal", terminalMaterials(), { stage: "build-code", review_scope: "terminal", phase_id: "P1", surface: "code", materials: terminalMaterials() }],
    ];
    for (const [reviewPoint, outerMaterials, innerRequest] of cases) {
      const taskDir = tempTask();
      const calls = [];
      writeTaskFile(taskDir, "input.json", JSON.stringify({ request: innerRequest }));
      const result = await dispatchReview({
        review_point: reviewPoint,
        materials: outerMaterials,
        hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: "task" },
        same_source: { result_refs: ["quality/reviews/standards.md", "quality/reviews/spec.md"] },
      }, { taskDir, runHetero: mockHetero(calls) });
      expect(result.status, `${reviewPoint} accepted mismatched ${JSON.stringify(innerRequest)}`).toBe("blocked");
      expect(result.code).toBe("HETERO_INPUT_MISMATCH");
      expect(calls).toHaveLength(0);
    }
  });

  it("recorded_ref 绑定实际结果身份与当前工作树 S0；失败闭路不覆盖可用原件", async () => {
    const taskDir = join(tempTask(), "task");
    const work = join(tempTask(), "worktree");
    mkdirSync(taskDir, { recursive: true });
    mkdirSync(work, { recursive: true });
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args) => execFileSync("git", args, { cwd: work, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.name", "p2 r1 fix fixture");
    git("config", "user.email", "p2-r1-fix@example.invalid");
    const appBytes = "export const value = 1;\n";
    writeFileSync(join(work, "app.mjs"), appBytes);
    git("add", ".");
    git("commit", "-qm", "baseline");
    const head = git("rev-parse", "HEAD");
    const executionBytes = JSON.stringify({ schema_version: "p2-execution-result.v1", fixed_s0: { file_sha256: { "app.mjs": sha256(appBytes) } } });
    writeTaskFile(taskDir, "quality/evidence/execution-result.json", executionBytes);
    writeTaskFile(taskDir, "task.json", JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: "t1", target_repo_root: work,
      workspace_mode: "existing", workspace_root: work, activation_cohort: "post", record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    const materials = { ...CODE_MATERIALS, execution_files: { ref: "quality/evidence/execution-result.json", sha256: sha256(executionBytes) } };
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", phase_id: "P1", surface: "code", materials } }));
    const sourceBytes = JSON.stringify({ captured_head: head, baseline_commit: head });
    writeTaskFile(taskDir, "quality/evidence/review-source.json", sourceBytes);
    const record = {
      version: "wh-review-result.v1", status: "available", stage: "build-code", review_scope: "phase", phase_id: "P1", task_id: "t1",
      request: { material_id: "m1", material_keys: Object.keys(materials).sort() },
      source_ref: { ref: "quality/evidence/review-source.json", sha256: sha256(sourceBytes) },
      provider_results: [{ provider: "kimi/flash", status: "completed", parse_outcome: "ok" }],
      findings: [],
    };
    writeTaskFile(taskDir, "quality/reviews/ocr-review.json", JSON.stringify(record));
    writeTaskFile(taskDir, "quality/reviews/same-source.md", "同源回件\n");
    writeTaskFile(taskDir, "quality/reviews/same-source-spec.md", "同源回件 Spec\n");
    const outDir = join(taskDir, "out");
    const first = await dispatchReview({
      review_point: "run-phase",
      materials,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: taskDir },
    }, { taskDir, cwd: work, outDir, runHetero: async () => ({
      status: "available", ok: true, result_ref: "quality/reviews/ocr-review.json",
      providers: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
      originals: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
    }) });
    expect(first.status).toBe("blocked");
    const recordedPath = join(outDir, "hetero-result.json");
    const saved = JSON.parse(readFileSync(recordedPath, "utf8"));
    expect(saved.request_binding.result_identity.material_id).toBe("m1");
    expect(saved.request_binding.worktree_identity.head).toBe(head);
    const mustNotRerun = async () => { throw new Error("recorded hetero must not be rerun"); };
    const closeRequest = {
      review_point: "run-phase", materials,
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: { result_refs: ["quality/reviews/same-source.md", "quality/reviews/same-source-spec.md"] },
    };
    const closing = await dispatchReview(closeRequest, { taskDir, cwd: work, runHetero: mustNotRerun });
    expect(closing.status).toBe("complete");
    expect(closing.hetero.recorded).toBe(true);

    writeTaskFile(taskDir, "quality/reviews/ocr-review.json", JSON.stringify({ ...record, findings: [{ issue: "changed after review" }] }));
    const changedRecord = await dispatchReview(closeRequest, { taskDir, cwd: work, runHetero: mustNotRerun });
    expect(changedRecord.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    writeTaskFile(taskDir, "quality/reviews/ocr-review.json", JSON.stringify(record));

    const wrongMaterials = await dispatchReview({
      ...closeRequest, materials: { ...materials, acceptance_criteria: "different acceptance" },
    }, { taskDir, cwd: work, outDir, runHetero: mustNotRerun });
    expect(wrongMaterials.status).toBe("blocked");
    expect(wrongMaterials.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(JSON.parse(readFileSync(recordedPath, "utf8")).status, "failed closing must not overwrite a usable hetero-result.json").toBe("available");

    writeFileSync(join(work, "app.mjs"), "export const value = 2;\n");
    const changedWorktree = await dispatchReview(closeRequest, { taskDir, cwd: work, runHetero: mustNotRerun });
    expect(changedWorktree.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    writeFileSync(join(work, "app.mjs"), appBytes);
    writeTaskFile(taskDir, "quality/evidence/execution-result.json", `${executionBytes}\n`);
    const changedTarget = await dispatchReview(closeRequest, { taskDir, cwd: work, runHetero: mustNotRerun });
    expect(changedTarget.hetero.code).toBe("HETERO_RECORD_UNBOUND");
  });
  it("请求文件在异源执行期间改变时，保存的绑定不再可用", async () => {
    const taskDir = tempTask();
    const outDir = join(taskDir, "out");
    writeTaskFile(taskDir, "quality/reviews/same-source-r1.md", "同源回件\n");
    writeTaskFile(taskDir, "packet/request.json", "{\"request\":{\"stage\":\"make-decision\",\"review_track\":\"direction\",\"materials\":{}}}\n");
    const first = await dispatchReview(
      { review_point: "direction", materials: DOC_MATERIALS, hetero: { request: "packet/request.json" } },
      { taskDir, outDir, runHetero: async () => {
        writeTaskFile(taskDir, "packet/request.json", "{\"request\":{\"stage\":\"make-decision\",\"review_track\":\"direction\",\"materials\":{\"changed\":true}}}\n");
        return { status: "available", ok: true, providers: [{ source: "kimi", status: "completed", ref: "raw/x" }],
          originals: [{ source: "kimi", status: "completed", ref: "raw/x" }] };
      } },
    );
    expect(first.status).toBe("blocked");
    const closing = await dispatchReview({
      review_point: "direction", materials: DOC_MATERIALS,
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
    }, { taskDir, runHetero: async () => { throw new Error("recorded hetero must not be rerun"); } });
    expect(closing.hetero.code).toBe("HETERO_RECORD_UNBOUND");
  });

});

describe("P2 第二轮: 路径包含、来源与身份绑定", () => {
  function bindingFixture({ taskInsideWork = false } = {}) {
    const root = join(tempTask(), "root");
    const work = join(root, "worktree");
    mkdirSync(work, { recursive: true });
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args) => execFileSync("git", args, { cwd: work, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.name", "p2 round2 fixture");
    git("config", "user.email", "p2-r2@example.invalid");
    const appBytes = "export const value = 1;\n";
    writeFileSync(join(work, "app.mjs"), appBytes);
    git("add", ".");
    git("commit", "-qm", "baseline");
    const head = git("rev-parse", "HEAD");
    writeFileSync(join(work, "app.mjs"), "export const value = 2;\n");
    const taskDir = taskInsideWork ? join(work, ".p2-task") : join(root, "task");
    mkdirSync(taskDir, { recursive: true });
    const executionBytes = JSON.stringify({
      schema_version: "p2-execution-result.v1",
      fixed_s0: { head_commit: head, base_commit: head, files: ["app.mjs"], file_sha256: { "app.mjs": sha256("export const value = 2;\n") } },
    });
    writeTaskFile(taskDir, "task.json", JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: "t1", target_repo_root: work,
      workspace_mode: "existing", workspace_root: work, activation_cohort: "post", record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    writeTaskFile(taskDir, "quality/evidence/execution-result.json", executionBytes);
    const executionFiles = { ref: "quality/evidence/execution-result.json", sha256: sha256(executionBytes) };
    writeTaskFile(taskDir, "quality/reviews/same-source.md", "同源回件\n");
    writeTaskFile(taskDir, "quality/reviews/same-source-spec.md", "同源回件 Spec\n");
    const writeSourceAndRecord = (recordOverrides = {}, sourceOverrides = {}) => {
      const sourceBytes = JSON.stringify({ captured_head: head, baseline_commit: head, ...sourceOverrides });
      writeTaskFile(taskDir, "quality/evidence/review-source.json", sourceBytes);
      const record = {
        version: "wh-review-result.v1", status: "available", stage: "build-code", review_scope: "phase", phase_id: "P1", task_id: "t1",
        request: { material_id: "m1", material_keys: [] },
        source_ref: { ref: "quality/evidence/review-source.json", sha256: sha256(sourceBytes) },
        provider_results: [{ provider: "kimi/flash", status: "completed", parse_outcome: "ok" }],
        findings: [],
        ...recordOverrides,
      };
      writeTaskFile(taskDir, "quality/reviews/ocr-review.json", JSON.stringify(record));
      return record;
    };
    const makeMaterials = (extra = {}) => {
      const materials = { ...CODE_MATERIALS, execution_files: executionFiles, ...extra };
      return materials;
    };
    const writeInput = (materials) => writeTaskFile(taskDir, "input.json", JSON.stringify({
      request: { stage: "build-code", review_scope: "phase", phase_id: "P1", surface: "code", materials },
    }));
    const outDir = join(taskDir, "out");
    return { root, work, taskDir, head, appBytes, executionFiles, writeSourceAndRecord, makeMaterials, writeInput, outDir, git };
  }

  function runFirst(fixture, materials, { resultRef = "quality/reviews/ocr-review.json", extraContext = {} } = {}) {
    fixture.writeInput(materials);
    return dispatchReview({
      review_point: "run-phase", materials,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: fixture.taskDir },
    }, { taskDir: fixture.taskDir, cwd: fixture.work, outDir: fixture.outDir, runHetero: async () => ({
      status: "available", ok: true, result_ref: resultRef,
      providers: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
      originals: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
    }), ...extraContext });
  }

  function closeRequest(fixture, materials, recordedRef = "out/hetero-result.json") {
    return {
      review_point: "run-phase", materials,
      hetero: { recorded_ref: recordedRef },
      same_source: { result_refs: ["quality/reviews/same-source.md", "quality/reviews/same-source-spec.md"] },
    };
  }

  it("recorded_ref 必须是任务根内相对路径；result_ref/source_ref 越界与 source_ref 缺失、错摘要被拒", async () => {
    const fixture = bindingFixture();
    fixture.writeSourceAndRecord();
    const materials = fixture.makeMaterials();
    const first = await runFirst(fixture, materials);
    expect(first.status).toBe("blocked");
    const escape = await dispatchReview(
      { review_point: "run-phase", materials, hetero: { recorded_ref: "../outside.json" },
        same_source: { result_refs: ["quality/reviews/same-source.md", "quality/reviews/same-source-spec.md"] } },
      { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } },
    );
    expect(escape.hetero.code).toBe("HETERO_RECORD_INVALID");

    // result_ref escapes the task root: identity is rejected at save time.
    const escaped = bindingFixture();
    escaped.writeSourceAndRecord();
    const materials2 = escaped.makeMaterials();
    await runFirst(escaped, materials2, { resultRef: "../outside-review.json" });
    const saved = JSON.parse(readFileSync(join(escaped.outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.result_identity_error).toMatch(/task-relative|escapes|not readable/);
    const escapedClose = await dispatchReview(closeRequest(escaped, materials2), { taskDir: escaped.taskDir, cwd: escaped.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(escapedClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    // source_ref missing or digest-mismatched: closure refuses.
    const noSource = bindingFixture();
    noSource.writeSourceAndRecord({ source_ref: undefined });
    const materials3 = noSource.makeMaterials();
    await runFirst(noSource, materials3);
    const noSourceClose = await dispatchReview(closeRequest(noSource, materials3), { taskDir: noSource.taskDir, cwd: noSource.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(noSourceClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(noSourceClose.hetero.error).toMatch(/no source_ref|source_ref/);

    const badSource = bindingFixture();
    badSource.writeSourceAndRecord({ source_ref: { ref: "quality/evidence/review-source.json", sha256: "c".repeat(64) } });
    const materials4 = badSource.makeMaterials();
    await runFirst(badSource, materials4);
    const badSourceClose = await dispatchReview(closeRequest(badSource, materials4), { taskDir: badSource.taskDir, cwd: badSource.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(badSourceClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(badSourceClose.hetero.error).toMatch(/source_ref sha256 does not match/);
  });

  it("结果身份字段缺失或不匹配请求、且校验与回传 result_ref 不一致时拒绝闭路", async () => {
    const cases = [
      ["task_id", { task_id: "other-task" }, /task_id does not match/],
      ["stage", { stage: "build-plan" }, /stage does not match/],
      ["review_scope", { review_scope: "terminal" }, /review_scope does not match/],
      ["phase_id", { phase_id: "P2" }, /phase_id does not match/],
    ];
    for (const [label, override, expected] of cases) {
      const fixture = bindingFixture();
      fixture.writeSourceAndRecord(override);
      const materials = fixture.makeMaterials();
      await runFirst(fixture, materials);
      const closing = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } });
      expect(closing.hetero.code, label).toBe("HETERO_RECORD_UNBOUND");
      expect(closing.hetero.error, label).toMatch(expected);
    }
    const mismatch = bindingFixture();
    mismatch.writeSourceAndRecord();
    const materials = mismatch.makeMaterials();
    await runFirst(mismatch, materials);
    const heteroPath = join(mismatch.outDir, "hetero-result.json");
    const saved = JSON.parse(readFileSync(heteroPath, "utf8"));
    saved.result_ref = "quality/reviews/other-review.json";
    writeFileSync(heteroPath, JSON.stringify(saved, null, 2));
    const closing = await dispatchReview(closeRequest(mismatch, materials), { taskDir: mismatch.taskDir, cwd: mismatch.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(closing.hetero.error).toMatch(/verified result_ref differs|result_ref/);
  });

  it("taskDir/outDir 位于受审工作树内时不污染 S0；未跟踪实现文件仍会改变 S0", async () => {
    const fixture = bindingFixture({ taskInsideWork: true });
    fixture.writeSourceAndRecord();
    const materials = fixture.makeMaterials();
    await runFirst(fixture, materials);
    const saved = JSON.parse(readFileSync(join(fixture.outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.worktree_identity?.head).toBe(fixture.head);
    const closing = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.status).toBe("complete");

    writeFileSync(join(fixture.work, "untracked-impl.mjs"), "export const leaked = 1;\n");
    const changed = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(changed.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(changed.hetero.error).toMatch(/worktree S0\/diff differs|code snapshot changed/);
  });

  it("git untracked 清单不可用时保存的 S0 身份为不可用，闭路不冒可用", async () => {
    const fixture = bindingFixture();
    fixture.writeSourceAndRecord();
    const materials = fixture.makeMaterials();
    const shimDir = join(fixture.root, "git-shim");
    mkdirSync(shimDir, { recursive: true });
    const realGit = execFileSync("which", ["git"], { encoding: "utf8" }).trim();
    writeFileSync(join(shimDir, "git"), `#!/bin/sh\nfor arg in "$@"; do\n  if [ "$arg" = "ls-files" ]; then exit 1; fi\ndone\nexec ${realGit} "$@"\n`, { mode: 0o755 });
    const previousPath = process.env.PATH;
    process.env.PATH = `${shimDir}:${previousPath}`;
    try {
      const first = await runFirst(fixture, materials);
      expect(first.status).toBe("blocked");
    } finally {
      process.env.PATH = previousPath;
    }
    const saved = JSON.parse(readFileSync(join(fixture.outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.worktree_identity).toBeNull();
    expect(saved.request_binding.worktree_unavailable).toMatch(/untracked file inventory is unavailable/);
    const closing = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(closing.hetero.error).toMatch(/no usable S0 identity/);
  });

  it("任务未声明 workspace_mode 时由 target_repo_root + task_id 解析受审工作树", async () => {
    const root = join(tempTask(), "deterministic"), repo = join(root, "repo");
    mkdirSync(repo, { recursive: true });
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.name", "p2 deterministic fixture");
    git("config", "user.email", "p2-det@example.invalid");
    writeFileSync(join(repo, "app.mjs"), "export const value = 1;\n");
    git("add", ".");
    git("commit", "-qm", "baseline");
    const taskId = "deterministic-task";
    const work = join(root, `repo-${taskId}`);
    git("worktree", "add", "-q", "-b", `task/workflowhub/${taskId}`, work, "main");
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: work, env, encoding: "utf8" }).trim();
    writeFileSync(join(work, "app.mjs"), "export const value = 2;\n");
    const taskDir = join(root, "task");
    writeTaskFile(taskDir, "task.json", JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: taskId, target_repo_root: repo,
      activation_cohort: "post", record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    const executionBytes = JSON.stringify({
      schema_version: "p2-execution-result.v1",
      fixed_s0: { head_commit: head, base_commit: head, files: ["app.mjs"], file_sha256: { "app.mjs": sha256("export const value = 2;\n") } },
    });
    writeTaskFile(taskDir, "quality/evidence/execution-result.json", executionBytes);
    const materials = { ...CODE_MATERIALS, execution_files: { ref: "quality/evidence/execution-result.json", sha256: sha256(executionBytes) } };
    writeTaskFile(taskDir, "input.json", JSON.stringify({ request: { stage: "build-code", review_scope: "phase", phase_id: "P1", surface: "code", materials } }));
    const sourceBytes = JSON.stringify({ captured_head: head, baseline_commit: head });
    writeTaskFile(taskDir, "quality/evidence/review-source.json", sourceBytes);
    writeTaskFile(taskDir, "quality/reviews/ocr-review.json", JSON.stringify({
      version: "wh-review-result.v1", status: "available", stage: "build-code", review_scope: "phase", phase_id: "P1", task_id: taskId,
      request: { material_id: "m1", material_keys: [] },
      source_ref: { ref: "quality/evidence/review-source.json", sha256: sha256(sourceBytes) },
      provider_results: [{ provider: "kimi/flash", status: "completed", parse_outcome: "ok" }], findings: [],
    }));
    writeTaskFile(taskDir, "quality/reviews/same-source.md", "同源回件\n");
    writeTaskFile(taskDir, "quality/reviews/same-source-spec.md", "同源回件 Spec\n");
    const outDir = join(taskDir, "out");
    const first = await dispatchReview({
      review_point: "run-phase", materials,
      hetero: { input: "input.json", project: "workflowhub", task: taskId, task_path: taskDir },
    }, { taskDir, cwd: root, outDir, runHetero: async () => ({
      status: "available", ok: true, result_ref: "quality/reviews/ocr-review.json",
      providers: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
      originals: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
    }) });
    expect(first.status).toBe("blocked");
    const saved = JSON.parse(readFileSync(join(outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.worktree_identity?.head).toBe(head);
    const closing = await dispatchReview({
      review_point: "run-phase", materials,
      hetero: { recorded_ref: "out/hetero-result.json" },
      same_source: { result_refs: ["quality/reviews/same-source.md", "quality/reviews/same-source-spec.md"] },
    }, { taskDir, cwd: root, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.status).toBe("complete");
  });

  it("闭路绑定任务解析出的受审工作树，不用调用方启动目录", async () => {
    const fixture = bindingFixture();
    fixture.writeSourceAndRecord();
    const materials = fixture.makeMaterials();
    fixture.writeInput(materials);
    const launchDir = fixture.root; // not a git repository: a launch-cwd binding would fail
    const first = await dispatchReview({
      review_point: "run-phase", materials,
      hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: fixture.taskDir },
    }, { taskDir: fixture.taskDir, cwd: launchDir, outDir: fixture.outDir, runHetero: async () => ({
      status: "available", ok: true, result_ref: "quality/reviews/ocr-review.json",
      providers: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
      originals: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
    }) });
    expect(first.status).toBe("blocked");
    const saved = JSON.parse(readFileSync(join(fixture.outDir, "hetero-result.json"), "utf8"));
    expect(saved.request_binding.worktree_identity?.head).toBe(fixture.head);
    const closing = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: launchDir, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.status).toBe("complete");
    expect(closing.hetero.recorded).toBe(true);
  });

  it("existing 任务空 workspace_root 不退回启动目录；未跟踪不可读即 unavailable", async () => {
    const emptyRoot = bindingFixture();
    emptyRoot.writeSourceAndRecord();
    writeTaskFile(emptyRoot.taskDir, "task.json", JSON.stringify({
      schema_version: "1.0.0", project_name: "workflowhub", task_id: "t1", target_repo_root: emptyRoot.work,
      workspace_mode: "existing", workspace_root: "", activation_cohort: "post", record_model: "vnext-single-write", issue_ids: [], inputs: {},
    }));
    const materials = emptyRoot.makeMaterials();
    await runFirst(emptyRoot, materials);
    const savedEmpty = JSON.parse(readFileSync(join(emptyRoot.outDir, "hetero-result.json"), "utf8"));
    expect(savedEmpty.request_binding.worktree_identity).toBeNull();
    expect(savedEmpty.request_binding.worktree_unavailable).toMatch(/task worktree root is unavailable/);
    const emptyClose = await dispatchReview(closeRequest(emptyRoot, materials), { taskDir: emptyRoot.taskDir, cwd: emptyRoot.root, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(emptyClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    const unreadable = bindingFixture();
    unreadable.writeSourceAndRecord();
    symlinkSync(join(unreadable.work, "absent-target"), join(unreadable.work, "dangling-untracked.mjs"));
    const materials2 = unreadable.makeMaterials();
    await runFirst(unreadable, materials2);
    const savedUnreadable = JSON.parse(readFileSync(join(unreadable.outDir, "hetero-result.json"), "utf8"));
    expect(savedUnreadable.request_binding.worktree_identity).toBeNull();
    expect(savedUnreadable.request_binding.worktree_unavailable).toMatch(/untracked file is unreadable: dangling-untracked\.mjs/);
    const unreadableClose = await dispatchReview(closeRequest(unreadable, materials2), { taskDir: unreadable.taskDir, cwd: unreadable.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(unreadableClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");
  });

  it("审查后 Git 不可用记显式 null 并拒绝闭路", async () => {
    const after = bindingFixture();
    after.writeSourceAndRecord();
    const shimDir = join(after.root, "git-shim");
    mkdirSync(shimDir, { recursive: true });
    const realGit = execFileSync("which", ["git"], { encoding: "utf8" }).trim();
    writeFileSync(join(shimDir, "git"), `#!/bin/sh\nfor arg in "$@"; do\n  if [ "$arg" = "ls-files" ]; then exit 1; fi\ndone\nexec ${realGit} "$@"\n`, { mode: 0o755 });
    const materials2 = after.makeMaterials();
    after.writeInput(materials2);
    const previousPath = process.env.PATH;
    let firstAfter;
    try {
      firstAfter = await dispatchReview({
        review_point: "run-phase", materials: materials2,
        hetero: { input: "input.json", project: "workflowhub", task: "t1", task_path: after.taskDir },
      }, { taskDir: after.taskDir, cwd: after.work, outDir: after.outDir, runHetero: async () => {
        process.env.PATH = `${shimDir}:${previousPath}`;
        return { status: "available", ok: true, result_ref: "quality/reviews/ocr-review.json",
          providers: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }],
          originals: [{ source: "kimi/flash", status: "completed", ref: "raw/x" }] };
      } });
    } finally {
      process.env.PATH = previousPath;
    }
    expect(firstAfter.status).toBe("blocked");
    const savedAfter = JSON.parse(readFileSync(join(after.outDir, "hetero-result.json"), "utf8"));
    expect(Object.hasOwn(savedAfter.request_binding, "worktree_identity_after")).toBe(true);
    expect(savedAfter.request_binding.worktree_identity_after).toBeNull();
    expect(savedAfter.request_binding.worktree_unavailable_after).toMatch(/untracked file inventory is unavailable/);
    const afterClose = await dispatchReview(closeRequest(after, materials2), { taskDir: after.taskDir, cwd: after.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(afterClose.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(afterClose.hetero.error).toMatch(/changed or became unavailable while the heterologous review ran/);
  });

  it("闭路材料按 task 根与工作树各自根解析；同名副本不替代实际材料", async () => {
    const fixture = bindingFixture();
    const taskCopy = "task-root spec copy\n";
    const workCopy = "worktree spec copy\n";
    writeTaskFile(fixture.taskDir, "quality/evidence/shared-spec.md", taskCopy);
    writeTaskFile(fixture.work, "quality/evidence/shared-spec.md", workCopy);
    const sharedSpec = { ref: "quality/evidence/shared-spec.md", sha256: sha256(workCopy) };
    fixture.writeSourceAndRecord();
    const materials = fixture.makeMaterials({ approved_spec: sharedSpec });
    await runFirst(fixture, materials);
    const closing = await dispatchReview(closeRequest(fixture, materials), { taskDir: fixture.taskDir, cwd: fixture.work, runHetero: async () => { throw new Error("must not rerun"); } });
    expect(closing.hetero.code).toBe("HETERO_RECORD_UNBOUND");
    expect(closing.hetero.error).toMatch(/approved_spec target bytes changed|approved_spec target/);
  });
});
