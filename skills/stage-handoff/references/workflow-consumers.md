# 四个 workflow 的保存句（改这些 workflow 时读）

本文件是 `skills/stage-handoff/SKILL.md`「结束条件与边界」里四个保存句的原文与落点。行位随编辑漂移，按句首定位，不按旧行号打开。四句都使用本方法返回的实际绝对路径。

- `workflows/make-decision/SKILL.md`：句首「改动前用工作区/范围核对工具确认目标」；同段交接用本方法、报实际不可变绝对路径，阶段末统一执行一次。
- `workflows/build-plan/SKILL.md`：句首「当前材料决定工作内容」；同段主会话保存交接、报实际不可变绝对路径，阶段末统一执行。
- `workflows/build-prd/SKILL.md`：句首「对目标材料先核工作区和写集」；同段按方法保存、报实际不可变绝对路径，阶段末统一执行。
- `workflows/build-code/SKILL.md`：句首「整个 stage 末按第 12 步执行阶段收口」与「本节覆盖旧步骤12的最后阶段输出」；终末默认 final-report、仅用户请求时用人读交接，接续时的回读入口在同文件第 1 步（句首「核真实工作区/分支/状态、当前Phase与写集」）；build-code 读取同一方法。
