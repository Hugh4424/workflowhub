// 包 2（P2）恢复五问与关闭读回合同（vitest）。
// ORACLE-RECOVERY-FIVE：现有 Phase 模板的风险段含恢复五问与触发/演练/分界判据。
// ORACLE-RECOVERY-CLOSE：stage-close §6／§7 按动作读同一张卡，缺项停该动作与下游。
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const template = readFileSync(new URL("../../skills/spec-plan/templates/phase-template.md", import.meta.url), "utf8");
const stageClose = readFileSync(new URL("../../skills/stage-close/SKILL.md", import.meta.url), "utf8");

/** 取 markdown 里以给定标题开头的那一节正文（到下一个同级或更高级标题为止）。 */
function section(text, heading) {
  const start = text.indexOf(heading);
  if (start < 0) return "";
  const rest = text.slice(start + heading.length);
  const end = rest.search(/\n## /);
  return end < 0 ? rest : rest.slice(0, end);
}

const RECOVERY_LABELS = ["谁拥有写入", "旧数据与引用怎样保持完整", "失败信号是什么", "如何恢复服务", "怎样证实回到可用状态"];

describe("P2 T002 模板恢复五问（ORACLE-RECOVERY-FIVE）", () => {
  it("ORACLE-RECOVERY-FIVE 模板风险段含五问、触发判法、不适用边界、演练三态（含第三态）与回滚/恢复分界", () => {
    const riskLine = template.split("\n").findIndex((line) => line.startsWith("- **风险**"));
    const remedyLine = template.indexOf("- **补救与交接**");
    expect(riskLine).toBeGreaterThan(-1);
    expect(remedyLine).toBeGreaterThan(-1);
    const riskSection = template.slice(template.indexOf("- **风险**"), remedyLine);
    const bullet = riskSection.split("\n").find((line) => line.startsWith("- **持久状态恢复五问**"));
    expect(bullet, "风险段缺「持久状态恢复五问」条目").toBeTruthy();

    for (const label of RECOVERY_LABELS) expect(bullet, `缺第 ${RECOVERY_LABELS.indexOf(label) + 1} 问`).toContain(label);

    // 触发判法：先列持久对象；列出任一项即必答；确无持久变更才可写不适用。
    expect(bullet).toContain("先列本 Phase 会写／删／迁移的持久对象");
    expect(bullet).toContain("列出任一项即五问必答");
    expect(bullet).toContain("确无持久状态变更才写「不适用」＋具体理由");

    // 演练三态与「未演练不等于可执行」；无原件不得写已演练。
    expect(bullet).toContain("已演练");
    expect(bullet).toContain("未演练");
    expect(bullet).toContain("「未演练」写 owner 与恢复条件");
    expect(bullet).toContain("「不适用」写无第 5 层动作的理由");
    expect(bullet).toContain("未演练不等于可执行");
    expect(bullet).toContain("不得写成已演练");

    // 回滚五问与恢复五问的分界，不得互替。
    expect(bullet).toContain("回滚五问判撤回是否成功，恢复五问判动作前有无恢复答案，两者不得互替");
  });
});

describe("P2 T003 关闭读回（ORACLE-RECOVERY-CLOSE）", () => {
  const closeSection = section(stageClose, "## 6. 最终归档和清理前一次真实范围确认");
  const removalSection = section(stageClose, "## 7. 安全移除、分支删除与逐项读回");

  it("ORACLE-RECOVERY-CLOSE §6 在取得删除确认前按动作读同一张卡的五问", () => {
    expect(closeSection.length).toBeGreaterThan(0);
    expect(closeSection).toContain("持久状态变更动作");
    expect(closeSection).toContain("找到声明该对象的 Phase 卡");
    expect(closeSection).toContain("多张全读");
    expect(closeSection).toContain("零张");
    expect(closeSection).toContain("`unavailable`");
    expect(closeSection).toContain("五问齐且有原件才继续");
    expect(closeSection).toContain("第 5 层");
    expect(closeSection).toContain("演练原件");
    expect(closeSection).toContain("`blocked_by`");
    expect(closeSection).toContain("已完成 commit");
    expect(closeSection).toContain("不改写");
    expect(closeSection).toContain("关闭证据");
    expect(closeSection).toContain("不适用");
  });

  it("ORACLE-RECOVERY-CLOSE §7 删未知/私有/非 Git 字节时引用同一读回", () => {
    expect(removalSection.length).toBeGreaterThan(0);
    expect(removalSection).toContain("同一读回");
    expect(removalSection).toContain("§6");
  });

  it("ORACLE-RECOVERY-CLOSE 五问正文只在活技能模板一处，关闭文件不复制五标签", () => {
    for (const label of RECOVERY_LABELS) expect(stageClose).not.toContain(label);
  });

  it("ORACLE-RECOVERY-CLOSE 关闭读回是技能读者门，不声称机器拒绝", () => {
    expect(closeSection).toContain("技能读者门");
    expect(closeSection).not.toContain("close-action JSON 会拒绝");
  });
});
