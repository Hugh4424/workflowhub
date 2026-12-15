// ORACLE-WH-REVIEW-AUTODISPATCH — 一次派发动作的两条硬修正锁。
//
// 对象是 `skills/wh-review/scripts/dispatch-review.mjs` 的真实导出与
// `skills/wh-review/` 的合同字节。本文件只判四件事：
//  1. 一次调用能自动跑异源（mock），同源与异源都在时才算 complete；
//  2. 缺同源时返回 blocked，异源仍自动跑过，且不写通过；
//  3. 缺异源时返回 blocked，且不启动异源；
//  4. wh-review 的入口与代码合同不含独立测试职责，测试明确归 run-phase。
// 每个正向断言都配坏例，证明它不是恒真。
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { dispatchReview, precheckMaterials, REVIEW_POINTS } from "../../skills/wh-review/scripts/dispatch-review.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SKILL_DIR = resolve(ROOT, "skills/wh-review");
const TEMPS = [];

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
        hetero: { recorded_ref: join(outDir, "hetero-result.json") },
        same_source: { result_refs: ["quality/reviews/same-source-r1.md"] },
      },
      { taskDir, runHetero: async () => { throw new Error("recorded hetero must not be rerun"); } },
    );
    expect(calls).toHaveLength(1);
    expect(closing.status).toBe("complete");
    expect(closing.hetero.recorded).toBe(true);
    expect(closing.hetero.originals).toEqual([{ source: "recorded_hetero", status: "available", ref: join(outDir, "hetero-result.json") }]);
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
    const mustNotRerun = async () => { throw new Error("recorded hetero must not be rerun"); };

    const wrongMaterials = await dispatchReview({
      review_point: "direction",
      materials: { ...DOC_MATERIALS, raw_requirement: "different request" },
      hetero: { recorded_ref: recordedPath },
      same_source: sameSource,
    }, { taskDir, runHetero: mustNotRerun });
    expect(wrongMaterials.status).toBe("blocked");
    expect(wrongMaterials.hetero.code).toBe("HETERO_RECORD_UNBOUND");

    writeTaskFile(taskDir, "packet/request.json", `${directionInput()}changed\n`);
    const changedInput = await dispatchReview({
      review_point: "direction",
      materials: DOC_MATERIALS,
      hetero: { recorded_ref: recordedPath },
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
      hetero: { recorded_ref: recordedPath },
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
