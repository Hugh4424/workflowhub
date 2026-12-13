# 统一问题卡（第 3 步正本）

本文件是 [talk-with-zhipeng](../SKILL.md) 第 3 步「每题必须使用统一问题卡」的逐字模板。字段含义、外部字段到内部表示的映射与用户可见措辞分别见正文「问答工具 IO 契约」「用户可见的说话方式」，此处不复制。

```yaml
question_id: scope-boundary
axis: 范围边界
independent: true
options:
  - { option_id: conservative, label: 保守, meaning: "先少做一点", consequence: "范围更小", risk: "收益延后" }
  - { option_id: recommended, label: 推荐, meaning: "直接解决当前问题", consequence: "一次解决", risk: "改动面更大" }
recommended: recommended
recommendation_reason: "当前事实最支持这个选项"
```
