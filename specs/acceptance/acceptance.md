# WorkflowHub 验收

版本/最后更新：2026-10-25。作用域：本项目当前任务。owner：当前task验收与专业质量owner；consumer：独立测试、OCR和build-code 终末执行者。

## 依据与职责

[标准工作方法](../../docs/standard-workflow.md#build-code-测试与质量)、[build-code 终末](../../workflows/build-code/SKILL.md#最后-phase终末承接)、当前task spec Appendix A为原判据。

本件是专业规则读法与最小适用边界，不替代原字段、业务需求、判据或执行记录。

## 专业规则与失败边界

每Phase按承接AC与真实输入首判，末Phase聚合沿途结论及必要未闭环case；测试范围与例外沿[标准工作方法](../../docs/standard-workflow.md#build-code-测试与质量)。原输出/回执/审查保唯一真实原件，经认证task.captureCommand/appendRecord保存。fixture/静态结构/真实服务分别说明，exit0不代语义或业务完成。

**`ORACLE-*` 标签必须真能 `grep` 到**（2026-12-04 独立验证）：每条标签要能在**它声明的那个文件**里搜到，自检 `grep -c '<标签>' <声明的文件>` 必须 ≥1。只写标签不写断言、或标签与所声明文件不相干，按**未填**记，不按已覆盖算。**写进说明文字的不算声明**——例如「原写 X 是自造的」这种解释句里出现标签名，不该被要求有断言。
（来源：本任务 `e1c86175` 修了检查器的标签名截断；此前它遇到带全角括号的 oracle 行会整个跳过，三处假声明因此一直没被拦住。破坏验证：真标签改假 → 加严前 0 failed、加严后报 `oracle-label-missing`；全 24 卡回归 24/24 不误伤。）；unknown/unavailable/incomplete限制完成陈述，不阻安全修复。独立质量裁决不由实施者自签。

## 真实consumer与接缝

build-code各Phase作者交原件；独立测试及build-code 终末从当前spec/Phase、真实实现和原始质量记录逐面核对。

## 反例与核对

反例：复制接口/质量字段表并以本文存在宣称真实任务通过，或失败改成默认成功。独立reader从项目AGENTS到本入口、正文和具名原源，选一正常及无效输入核唯一owner/错误方向；执行结果只写任务原件，不写本文为pass。

## 缺口与维护

未读具体任务的权限、环境、并发和服务效果保持unknown，由对应任务/专业owner补真实原件；仅暂停依赖缺规则的判断，安全工作继续。修改本件先核适用原源/consumer，不从当前偶然实现推应然标准；原源变化同步必要导航，不清洗历史。
