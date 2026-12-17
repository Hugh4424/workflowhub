# 原始提示词

核对原始意图时读下方原文，保持逐字不变以追溯来源。
原文中的任务数、重复次数和「高 2 分」阈值是历史示例，不是现行规则。
现行评测按[分数表](scorecard.md)执行：每题每条件至少 5 次独立运行、交错顺序，淘汰线在预登记时确定。

## 三类手段各解决什么问题？

- **机械替代（E）**　把确定性要求转成类型、检查器、脚本或测试，让默认入口直接拦错，省去模型每次重读散文。
  替代成立以真实消费者收到正确结果和错误为准，不以新增文件或关键词存在为准。
- **真实读取审计**　区分自动注入、实际打开、成功返回和进入模型的内容，找出从未打开、重复读取或读了却不改变选择的文本。
  审计只提供删留线索，打开次数本身不决定文件去留。
- **盲评（含文字消融）**　在匿名条件下由跨提供方家族的独立裁判比较产物与执行轨迹，区分结构收益和文字边际贡献。
  盲评防止作者偏好和版本标签影响判断，不能替代真实入口的行为检查。

审计根说明时按实际内容区分规则、流程和判断，例如逐条核 `AGENTS.md#现在守什么边界` 中各项约束的承接者。
改技能时只提炼通用方法，不把原文的历史题目、示例数字或某个仓库的专用命令复制给被改技能。

```text
Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:
   - Restates code or types (delete)
   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - Irreducible judgment call (candidate to keep, only if concise)

2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch.

3. Run a blinded ablation eval before keeping any remaining instructions/skills:
   - Pick 1 to 2 representative real tasks from this repo with an objective rubric and stress tests.
   - Pre-register a prune rule before running (for example: drop the larger text set unless its median beats the smaller set by at least 2 points).
   - Run 3 fresh isolated replicates per condition on clean commits that differ ONLY in the text under test:
     - A: full current instructions/skills
     - B: domain-only instructions
     - C: minimal root instructions only (0 skills/extra docs)
   - Audit transcripts for leaks (verify which files were actually opened vs just sitting in the system prompt).
   - Grade blinded diffs + built artifacts only (strip branch names, SHAs, and notes) using a separate judge model + automated probe tests.

4. Report the scorecard, which docs/skills were never opened, where extra text hurt or helped, and delete everything that fails the pre-registered prune rule. Turn any recurring failure modes into tests or lints, not new prose.
```
