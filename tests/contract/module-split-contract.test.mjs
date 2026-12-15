// ORACLE-MODULE-SPLIT-001/002/003 — module split method, checker, sample and
// read entries. Every assertion reads real production bytes: the checker is the
// subject for the card shape, the sample for the T004 modules, and the index,
// spec-maker, template and two review contracts for the five read entries.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { checkSplitCard } from "../../skills/module-split/scripts/check-split-card.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const FIX = "tests/fixtures/module-split";
const ANCHOR = "skills/module-split/SKILL.md#split-method";
const read = (relative) => readFileSync(isAbsolute(relative) ? relative : join(ROOT, relative), "utf8");
const SKILL = process.env.MODULE_SPLIT_SKILL_UNDER_TEST ?? "skills/module-split/SKILL.md";
const run = (argv) => spawnSync(process.execPath, argv, { cwd: ROOT, encoding: "utf8", timeout: 60000 });
const CLI = "skills/module-split/scripts/check-split-card.mjs";

function section(text, id, next) {
  const start = text.indexOf(`<a id="${id}">`);
  expect(start, `anchor ${id} missing`).toBeGreaterThanOrEqual(0);
  const end = next ? text.indexOf(`<a id="${next}">`) : text.length;
  expect(end, `anchor ${next} missing`).toBeGreaterThan(start);
  return text.slice(start, end);
}

describe("ORACLE-MODULE-SPLIT-001 split card shape and method body", () => {
  it("rejects a card whose only reason is a file count", () => {
    const bad = run([CLI, `${FIX}/bad-file-count.md`]);
    expect(bad.status, bad.stdout + bad.stderr).toBe(1);
    expect(bad.stdout + bad.stderr).toContain("FILE_COUNT_ONLY");
  });

  it("accepts the good card and names one code for each of the five defects", () => {
    const good = checkSplitCard(read(`${FIX}/good-split.md`));
    expect(good).toEqual({ ok: true, errors: [] });
    const single = run([CLI, `${FIX}/good-split.md`]);
    expect(single.status).toBe(0);
    expect(single.stdout).toContain("OK 1 card(s)");
    const cases = [
      ["bad-mutual-merge.md", "MERGE_REASON_MISSING"],
      ["bad-shared-oracle.md", "SHARED_ACCEPTANCE"],
      ["bad-exception-no-owner.md", "EXCEPTION_REASON_MISSING"],
      ["bad-test-only-consumer.md", "NO_REAL_CONSUMER"],
    ];
    for (const [fixture, code] of cases) {
      const result = run([CLI, `${FIX}/${fixture}`]);
      expect(result.status, `${fixture}\n${result.stdout}${result.stderr}`).toBe(1);
      expect(result.stdout + result.stderr).toContain(code);
    }
  });

  it("rejects a merge of mutually calling features even with the four items", () => {
    const full = read(`${FIX}/bad-mutual-merge.md`).replace(
      "- 合并或例外的四件：理由：放一起方便；owner：订单模块 owner。",
      "- 合并或例外的四件：共享状态：`orders/settled.jsonl`；调用方向：入口 → 结算用例 → 报价校验；拆开条件：当两个功能出现各自独立 oracle 时触发重判；owner：订单模块 owner。",
    );
    expect(checkSplitCard(full).errors.map((error) => error.code)).toContain("MUTUAL_MERGE");
    const proven = full.replace("共享状态：", "不能拆原因：两个功能共享同一订单事实，拆开会多出第二个写面；共享状态：");
    expect(checkSplitCard(proven).errors).toEqual([]);
    const placeholderReason = full.replace("共享状态：", "不能拆原因：无；共享状态：");
    expect(checkSplitCard(placeholderReason).errors.map((error) => error.code)).toContain("MUTUAL_MERGE");
    const negatedMutual = read(`${FIX}/bad-mutual-merge.md`)
      .replace("理由：放一起方便；owner：订单模块 owner。", "共享状态：`orders/settled.jsonl`；调用方向：入口 → 用例；拆开条件：当出现第二个独立状态 owner 时触发重判；owner：订单模块 owner。")
      .replace("两个互相调用的功能", "两个功能并非互相调用");
    expect(checkSplitCard(negatedMutual).errors).toEqual([]);
  });

  it("keeps the three-verdict table and the four file-count guards", () => {
    const text = read(SKILL);
    expect(text).toContain("### 三态判据表");
    for (const guard of ["输入禁文件清单", "判据表", "检查器拒收", "审查问句"]) expect(text).toContain(guard);
  });

  it("holds the file-count, consumer and exception negatives from the review", () => {
    const good = read(`${FIX}/good-split.md`);
    const chineseCount = checkSplitCard(good.replace(/^- 依据：.*$/m, "- 依据：本模块有三个子目录和六份文件，所以拆。"));
    expect(chineseCount.errors.map((error) => error.code)).toContain("FILE_COUNT_ONLY");
    const countWithBoundaries = checkSplitCard(good.replace(/^- 依据：.*$/m, "- 依据：共 20 个文件所以拆；运行边界、验收边界见上。"));
    expect(countWithBoundaries.errors.map((error) => error.code)).toContain("FILE_COUNT_ONLY");
    const testOnlyWithTarget = checkSplitCard(good.replace(/^- 消费者：.*$/m, "- 消费者：`tests/contract/order-settle.test.mjs` 是唯一调用点（测 `tools/cli/order-runtime.mjs`）。"));
    expect(testOnlyWithTarget.errors.map((error) => error.code)).toContain("NO_REAL_CONSUMER");
    const notWired = checkSplitCard(good.replace(/^- 消费者：.*$/m, "- 消费者：尚无 `tools/cli` 入口。"));
    expect(notWired.errors.map((error) => error.code)).toContain("NO_REAL_CONSUMER");
    const sameTest = checkSplitCard(good.replace(/^- 验收边界：.*$/m, "- 验收边界：与 task-store 跑同一测试。"));
    expect(sameTest.errors.map((error) => error.code)).toContain("SHARED_ACCEPTANCE");
    const negatedOracle = checkSplitCard(good.replace(/^- 验收边界：.*$/m, "- 验收边界：与报价校验不共用 oracle，另有独立断言。"));
    expect(negatedOracle.errors).toEqual([]);
    const differentModules = checkSplitCard(good.replace(/^- 验收边界：.*$/m, "- 验收边界：两个不同模块共用同一 oracle，改一处必须改两处。"));
    expect(differentModules.errors.map((error) => error.code)).toContain("SHARED_ACCEPTANCE");
    const sameOracleTwice = checkSplitCard(good.replace(/^- 验收边界：.*$/m, "- 验收边界：与同一 oracle 的两次运行对照，两次都是独立断言。"));
    expect(sameOracleTwice.errors).toEqual([]);
    const modulesShareTest = checkSplitCard(good.replace(/^- 验收边界：.*$/m, "- 验收边界：两个模块使用同一测试，改一处必须改两处。"));
    expect(modulesShareTest.errors.map((error) => error.code)).toContain("SHARED_ACCEPTANCE");
    const testsImportTools = checkSplitCard(good.replace(/^- 消费者：.*$/m, "- 消费者：`tests/contract/order-settle.test.mjs` 直接 import `tools/cli/order-runtime.mjs`。"));
    expect(testsImportTools.errors.map((error) => error.code)).toContain("NO_REAL_CONSUMER");
    const testsFirstProductionLater = checkSplitCard(good.replace(/^- 消费者：.*$/m, "- 消费者：`tests/contract/order-settle.test.mjs` 也覆盖；生产调用点在 `tools/cli/order-runtime.mjs#settleOrder`。"));
    expect(testsFirstProductionLater.errors).toEqual([]);
    const commaItems = checkSplitCard(read(`${FIX}/bad-mutual-merge.md`).replace(
      "理由：放一起方便；owner：订单模块 owner。",
      "共享状态：`orders/settled.jsonl`，调用方向：入口 → 用例，拆开条件：当出现第二个独立状态 owner 时触发重判，owner：订单模块 owner。",
    ));
    expect(commaItems.errors.map((error) => error.code)).not.toContain("MERGE_REASON_MISSING");
    const mutualInDependency = checkSplitCard(read(`${FIX}/bad-mutual-merge.md`)
      .replace("理由：放一起方便；owner：订单模块 owner。", "共享状态：`orders/settled.jsonl`；调用方向：入口 → 用例 → 报价；拆开条件：当出现第二个独立状态 owner 时触发重判；owner：订单模块 owner。")
      .replace(/^- 候选模块：.*$/m, "- 候选模块：报价校验与订单结算。")
      .replace(/^- 依赖方向：.*$/m, "- 依赖方向：入口 ↔ 报价校验双向调用，结算复用。"));
    expect(mutualInDependency.errors.map((error) => error.code)).toContain("MUTUAL_MERGE");
    const noRollback = checkSplitCard(good.replace(/^- 回退边界：.*$/m, "- 回退边界："));
    expect(noRollback.errors.map((error) => error.code)).toContain("NO_ROLLBACK");
    const placeholder = checkSplitCard(good.replace(/^- 状态 owner：.*$/m, "- 状态 owner：TBD"));
    expect(placeholder.errors.map((error) => error.code)).toContain("PLACEHOLDER_OWNER");
    const emptyException = read(`${FIX}/bad-exception-no-owner.md`).replace(
      "- 合并或例外的四件：原因：只剩归档示范卡与 CLI 子命令；影响：旧改调查停在 T005 入口，不改行为；恢复条件：T005 建现行模块文档并回填索引行。",
      "- 合并或例外的四件：原因：；影响：；owner：；恢复条件：",
    );
    expect(checkSplitCard(emptyException).errors.map((error) => error.code)).toContain("EXCEPTION_REASON_MISSING");
  });

  it("requires a named owner item in a merge card", () => {
    const merge = read(`${FIX}/bad-mutual-merge.md`);
    const legal = merge.replaceAll("互相调用", "相邻").replace(
      "- 合并或例外的四件：理由：放一起方便；owner：订单模块 owner。",
      "- 合并或例外的四件：共享状态：`orders/settled.jsonl`；调用方向：入口 → 结算用例 → 报价校验；拆开条件：当两个功能出现各自独立 oracle 时触发重判；owner：订单模块 owner。",
    );
    expect(checkSplitCard(legal).errors).toEqual([]);
    const noOwner = checkSplitCard(legal.replace("；owner：订单模块 owner。", "。"));
    expect(noOwner.errors.map((error) => error.code)).toContain("MERGE_REASON_MISSING");
    const fakeOwner = checkSplitCard(legal.replace("；owner：订单模块 owner。", "；说明：状态 owner 在别处。"));
    expect(fakeOwner.errors.map((error) => error.code)).toContain("MERGE_REASON_MISSING");
  });

  it("reads a shared oracle and a core production consumer from the declared text", () => {
    const good = read(`${FIX}/good-split.md`);
    const shared = good.replace(/^- 验收边界：.*$/m, "- 验收边界：与 task-store 同一测试，改结算也跑那条。");
    expect(checkSplitCard(shared).errors.map((error) => error.code)).toContain("SHARED_ACCEPTANCE");
    const negated = good.replace(/^- 验收边界：.*$/m, "- 验收边界：不与 task-store 共用同一 oracle，结算另有独立断言。");
    expect(checkSplitCard(negated).errors).toEqual([]);
    const core = good.replace(/^- 消费者：.*$/m, "- 消费者：`core/task-close.mjs#prepareDeliveryClosePlan` 是生产调用点。");
    expect(checkSplitCard(core).errors).toEqual([]);
  });

  it("keeps the six steps, eight counterexamples and four acceptance commands", () => {
    const text = read(SKILL);
    const method = section(text, "split-method", "split-card").split("### 三态判据表")[0];
    const steps = [...method.matchAll(/^(\d)\. \*\*/gm)].map((match) => Number(match[1]));
    expect(steps).toEqual([0, 1, 2, 3, 4, 5]);
    const counterexamples = section(text, "split-counterexamples", "split-acceptance");
    const examples = [...counterexamples.matchAll(/^(\d)\. /gm)].map((match) => Number(match[1]));
    expect(examples).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const acceptance = section(text, "split-acceptance", null);
    const commands = [...acceptance.matchAll(/^\d\. `(?:node|npx)[^`]+`/gm)];
    expect(commands).toHaveLength(4);
  });

  it("does not copy the five architecture rule bodies", () => {
    const text = read(SKILL);
    for (const body of ["业务判断只处理普通数据", "内侧只用普通值声明输入", "取数 → 判断 → 必要时写回", "入口、I/O、模型、配置与实现选择都在外侧", "跨模块只依赖公开接口或合同"]) {
      expect(text, `copied rule body: ${body}`).not.toContain(body);
    }
  });

  it("turns red when the method loses a step in a real copy", () => {
    if (process.env.MODULE_SPLIT_NEGATIVE_CONTROL) return;
    const original = read(SKILL);
    const broken = original.replace(/^3\. \*\*[^\n]*\n/m, "");
    expect(broken).not.toBe(original);
    const copy = join(mkdtempSync(join(tmpdir(), "module-split-neg-")), "SKILL.md");
    try {
      writeFileSync(copy, broken);
      const child = spawnSync("npx", ["--no-install", "vitest", "run", "tests/contract/module-split-contract.test.mjs", "--testNamePattern", "keeps the six steps"], {
        cwd: ROOT, encoding: "utf8", timeout: 120000,
        env: { ...process.env, MODULE_SPLIT_NEGATIVE_CONTROL: "1", MODULE_SPLIT_SKILL_UNDER_TEST: copy },
      });
      expect(child.status, child.stdout + child.stderr).toBe(1);
      expect(child.stdout + child.stderr).not.toContain("ENOENT");
      expect(child.stdout + child.stderr).toContain("keeps the six steps");
    } finally {
      rmSync(dirname(copy), { recursive: true, force: true });
    }
  });
});

describe("ORACLE-MODULE-SPLIT-002 T004 modules sample", () => {
  const expected = [
    ["capture-settlement", "并"],
    ["status begin", "例外"],
    ["runtime-facade", "例外"],
    ["stage-runtime", "例外"],
    ["task-handle＋task-store", "拆"],
    ["run-command", "拆"],
    ["storage-root", "并"],
  ];

  it("checks all seven module cards as one sample", () => {
    const result = checkSplitCard(read("skills/module-split/references/sample-t004.md"));
    expect(result).toEqual({ ok: true, errors: [] });
    const cli = run([CLI, "skills/module-split/references/sample-t004.md"]);
    expect(cli.status, cli.stdout + cli.stderr).toBe(0);
    expect(cli.stdout).toContain("OK 7 card(s)");
  });

  it("gives every T004 identity exactly once with its verdict", () => {
    const text = read("skills/module-split/references/sample-t004.md");
    const headings = [...text.matchAll(/^### (.+?) — ([^\n]+)$/gm)].map(([, name, verdict]) => [name.trim(), verdict.trim()]);
    expect(headings).toHaveLength(7);
    for (const [name, verdict] of expected) {
      expect(headings.filter(([heading]) => heading === name), `${name} appears once`).toHaveLength(1);
      expect(headings.find(([heading]) => heading === name)[1]).toBe(verdict);
    }
    const counterexamples = read(`${FIX}/bad-mutual-merge.md`);
    expect(counterexamples).toContain("判定：并");
  });
});

describe("ORACLE-MODULE-SPLIT-003 five read entries and registrations", () => {
  it("keeps the same method anchor in the five read entries", () => {
    const index = read("specs/modules/index.md");
    const [indexHead, indexLegacy] = index.split("## 旧改入口（T005）");
    expect(indexHead, "新增/改动模块时一节").toContain(ANCHOR);
    expect(indexLegacy, "旧改入口一节").toContain(ANCHOR);
    expect(indexLegacy).toContain("缺卡不选落点");
    const specMaker = read("skills/spec-maker/SKILL.md");
    // 2026-12-14 转正后：spec-maker 不再写规格增量，正文只留「逐模块核拆并依据、新功能先取拆并方法」；
    // 「每个模块块先出拆并卡／缺卡不写规格增量」两句正本迁到 spec-maker 单元合同，
    // 规格模板侧另有一份落点。两处都必须仍指同一方法锚。
    expect(specMaker).toContain("逐模块核拆并依据");
    expect(specMaker).toContain("涉及新功能先用");
    expect(specMaker).toContain(ANCHOR);
    // spec-maker 规格审的主合同已是 `contracts/phase.md` 的 spec-maker 单元分支；
    // `contracts/spec-maker.md` 只作历史兼容。拆并卡问句随主合同搬家，断言跟到新正本。
    const specMakerContractBody = read("skills/wh-review/contracts/phase.md");
    expect(specMakerContractBody, "spec-maker 单元分支没有「拆并卡在不在」问句").toContain("拆并卡在不在");
    expect(specMakerContractBody, "spec-maker 单元分支没指拆并方法锚").toContain(ANCHOR);
    expect(specMakerContractBody, "spec-maker 单元分支没提运行边界的失败码").toContain("运行边界");
    expect(read("skills/module-split/scripts/check-split-card.mjs"), "拆并检查器不再报 NO_RUN_BOUNDARY").toContain("NO_RUN_BOUNDARY");
    const template = read("skills/spec-specify/templates/spec-template.md");
    if (template.includes("先出拆并卡")) {
      expect(template).toContain(ANCHOR);
    } else {
      const bypassRef = process.env.MODULE_SPLIT_TEMPLATE_BYPASS;
      expect(bypassRef, "模板绕行时设 MODULE_SPLIT_TEMPLATE_BYPASS=<任务根>/quality/evidence/build-code/P4/acceptance/AC-MODULE-001/template-bypass.md").toBeTruthy();
      expect(existsSync(bypassRef), `模板绕行件不存在：${bypassRef}`).toBe(true);
      const bypass = readFileSync(bypassRef, "utf8");
      for (const item of ["原因", "影响", "owner", "恢复条件"]) {
        expect(bypass, `bypass ${item}`).toMatch(new RegExp(`^${item}[：:][ \\t]*\\S`, "m"));
      }
    }
    const specMakerContract = read("skills/wh-review/contracts/spec-maker.md");
    expect(specMakerContract).toContain(ANCHOR);
    expect(specMakerContract).toContain("NO_RUN_BOUNDARY");
    const buildPlanContract = read("skills/wh-review/contracts/phase.md");
    expect(buildPlanContract).toContain(ANCHOR);
    expect(buildPlanContract).toContain("NO_RUN_BOUNDARY");
  });

  it("registers the skill, bundle, reuse row and eleven move-map entries", () => {
    const catalog = yaml.load(read("skills/catalog.yaml"));
    const entry = catalog.skills.find((skill) => skill.name === "module-split");
    expect(entry).toBeTruthy();
    for (const key of ["path", "local_version", "last_reviewed_at", "status", "metrics_enabled", "standalone", "purpose", "design_idea", "used_by_stages", "upstream", "local_changes", "dependency_closure", "update_policy"]) {
      expect(Object.hasOwn(entry, key), `catalog key ${key}`).toBe(true);
    }
    expect(entry.path).toBe("skills/module-split/SKILL.md");
    expect(read("skills/reuse-registry.md")).toContain("module-split");
    const bundle = JSON.parse(read("skills/module-split/skill-bundle.json"));
    expect(bundle.skill).toBe("module-split");
    expect(bundle.files).toEqual([
      "SKILL.md",
      "references/sample-t004.md",
      "scripts/check-split-card.mjs",
    ]);
    for (const file of ["skills/module-split/SKILL.md", "skills/module-split/skill-bundle.json", "skills/module-split/references/sample-t004.md", "skills/module-split/scripts/check-split-card.mjs"]) {
      expect(existsSync(join(ROOT, file)), file).toBe(true);
    }
  });

  it("lists the eleven new paths in the move map and keeps manifests green", () => {
    const map = JSON.parse(read("docs/architecture/move-map.json"));
    const destinations = new Set(map.entries.map((row) => row.destination));
    const paths = [
      "skills/module-split/SKILL.md",
      "skills/module-split/skill-bundle.json",
      "skills/module-split/references/sample-t004.md",
      "skills/module-split/scripts/check-split-card.mjs",
      "tests/contract/module-split-contract.test.mjs",
      "tests/fixtures/module-split/good-split.md",
      "tests/fixtures/module-split/bad-file-count.md",
      "tests/fixtures/module-split/bad-mutual-merge.md",
      "tests/fixtures/module-split/bad-shared-oracle.md",
      "tests/fixtures/module-split/bad-exception-no-owner.md",
      "tests/fixtures/module-split/bad-test-only-consumer.md",
    ];
    for (const path of paths) expect(destinations.has(path), `move-map ${path}`).toBe(true);
    const manifests = run(["tools/cli/build-skill-manifests.mjs", "--check"]);
    expect(manifests.status, manifests.stdout + manifests.stderr).toBe(0);
  });
});
