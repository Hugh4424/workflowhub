// P5 / AC-P5-005 —— ORACLE-P5-PHASE-SIX。
// spec-maker 的 Phase 步骤只引 phase-maker 的两节，不复制方法正文；
// Phase 卡必须含首卡六项，六项缺一即不过。
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path) => {
  let text = readFileSync(resolve(ROOT, path), "utf8");
  if (path.endsWith("/SKILL.md")) {
    const refs = resolve(ROOT, path, "..", "references");
    if (existsSync(refs)) {
      for (const f of readdirSync(refs)) {
        if (f.endsWith(".md")) text += "\n" + readFileSync(resolve(refs, f), "utf8");
      }
    }
  }
  return text;
};

const SIX = ["目标", "操作", "成立条件", "成败信号", "真跑或替代边界", "执行者与原件"];

function phaseStep() {
  const text = read("skills/spec-maker/SKILL.md");
  // 2026-12-14 转正后：独立 Phase 是第 6 步，其后是第 7 步双路审查。
  return text.slice(text.indexOf("### 6. 独立 Phase"), text.indexOf("### 7. 同源 + 异源双路审查"));
}

test("AC-P5-005 spec-maker 只留 phase-maker 两节指针，不复制方法正文", () => {
  const step = phaseStep();
  expect(step, "第 6 步读不到").toBeTruthy();
  expect(step, "没指首卡纵切").toContain("skills/phase-maker/SKILL.md#首卡纵切");
  expect(step, "没指首卡回读六项与三账").toContain("skills/phase-maker/SKILL.md#首卡回读六项与三账");
  for (const copied of ["写集账", "测试面账", "决策账", "三账逐条落到同一张卡"]) {
    expect(step, `spec-maker 复制了 phase-maker 的方法正文「${copied}」`).not.toContain(copied);
  }
});

test("AC-P5-005 Phase 卡面六项逐字在场，成败信号要求一条必须失败的坏例", () => {
  const step = phaseStep();
  for (const item of SIX) {
    expect(step, `Phase 步骤的卡面缺六项之一「${item}」`).toContain(item);
  }
  expect(step, "成败信号没要求一条必须失败的坏例").toContain("必须失败的坏例");
  expect(step, "没写首卡五段的读法").toContain("公开入口 → 装配点 → 调用者 → 可见结果 → 失败信号");
  expect(step, "没写独立读者回读与原答落点").toMatch(/没参与写卡的独立读者[^。]*回读/);
  expect(step, "没写回读原答路径").toContain("-readback.md");
});

test("AC-P5-005 样例 Phase 卡（P5 卡）的首卡六项齐，可被独立读者逐项核对", () => {
  // 2026-12-14：旧任务材料已移入 `specs/archive/`，路径前缀随归档更新，断言不变。
  const card = read("specs/archive/delivery-quality-closeout-20261206/phases/P5-spec-maker-fusion.md");
  const start = card.indexOf("首卡六项：");
  expect(start, "P5 卡读不到「首卡六项」节").toBeGreaterThan(-1);
  const section = card.slice(start, card.indexOf("## 回读契约", start));
  for (const item of SIX) {
    expect(section, `P5 卡首卡六项缺「${item}」`).toContain(item);
  }
  expect(section, "P5 卡的成败信号没有必须失败的坏例").toMatch(/必须失败|必须红/);
  expect(section, "P5 卡没有写执行者与原件").toMatch(/原件/);
});
