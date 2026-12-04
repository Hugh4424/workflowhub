# 通用概念导航（唯一一份）

读者：手上有一个概念名（例如「规格写法」「简洁三问」），要直接找到它现在的标准正文，而不是按技能名猜。
用法：在第一列找到概念名 → 第二列打开权威文件与节名 → 按第三列判断这次要不要读 → 要改这份标准时按第四列找 owner。
本文件只做导航，**不复制任何规则正文**；正文只在第二列指向的原节，本节写不下的都不写。
打不开的锚、空标题、或只命中 `skills/catalog.yaml` 的元数据，都不算可用导航；缺项归该行 owner 恢复。

| 概念名 | 权威文件与节名 | 什么时候读 | 谁是 owner |
| --- | --- | --- | --- |
| 材料写作形状 | `skills/material-writing/SKILL.md#材料写作标准唯一` | 写材料与自检前 | material-writing 维护者 |
| 技能写作规范 | `skills/spec-specify/SKILL.md#技能写作规范wr001` | 写技能动作与判断前 | spec-specify 维护者 |
| 交接方法 | `skills/stage-handoff/SKILL.md#信息来源`、`#回读结果`、`#结束条件与边界` | 发布或读取真实交接时 | stage-handoff 维护者 |
| 简洁三问 | `skills/simplicity-guard/SKILL.md#四阶梯决策树`、`#packet-lens-contract` | 新增机制、改共享路径前 | simplicity-guard 维护者 |
| 收尾与执行步骤 | `skills/run-phase/SKILL.md#流程调研与设计不适用`、`#收尾单元复盘记录` | 执行 Phase 与收尾时 | run-phase 维护者 |
| 编号与来源写法 | `skills/decision-log/SKILL.md#编号写作规则`、`#来源与未决问题写法` | 写决定编号和来源时 | decision-log 维护者 |
| 自动作业与对外传输 | `skills/backend-testing/SKILL.md#自动作业与对外传输` | 自动执行或传出数据前 | backend-testing 维护者 |
| 复盘与单元记录 | `skills/stage-reflection/SKILL.md#单元模式单元复盘记录` | 单元完成时 | stage-reflection 维护者 |
| 经验归口与同步 | `skills/norm-sync/SKILL.md#触发与路由`、`#交回与验证` | 变化独立验证后同步时 | norm-sync 维护者 |
| 领域术语与 ADR | `skills/grill-with-docs/SKILL.md#domain-awareness`、`#offer-adrs-sparingly` | 遇领域词或不可逆决定时 | grill-with-docs 维护者 |
| 缺陷诊断 | `skills/diagnosing-bugs/SKILL.md#1-建立反馈回路` | 故障复现与定位前 | diagnosing-bugs 维护者 |
| 代码波及面 | `skills/knowledge-graph/SKILL.md#查询先找知识再定向读源` | 查当前调用及影响面时 | knowledge-graph 维护者 |
| 测试路线选择 | `skills/test-routing-advisor/SKILL.md#判类` | 为当前变更声明测试路线时 | test-routing-advisor 维护者 |
| 规格写法 | `skills/spec-specify/SKILL.md#post-cohort-specification-contract`、`#artifact-responsibility` | 计划作者扩展全局规格前 | spec-specify 维护者 |
| 阶段卡写法 | `skills/spec-plan/SKILL.md#post-cohort-authoring-contract`、`#task-graph-与-tracer-bullet` | 阶段作者按独立结果切任务并写完整 Phase 前 | spec-plan 维护者 |

## 这份文件怎么来的、什么时候删

- 十五行里前十三行来自包十一设计第十节与批次二 D07 原答；后两行「规格写法」「阶段卡写法」是由 `spec.md` 的「通用概念导航由谁供件，谁维护？」节派生的技术导航，不冒用户原十三项。
- 只给导航，不新增规则正文权威、不复制正文；原十三概念的具体出处见任务根 `quality/evidence/decision-maker/p11/design.md` 第十节。
- 删除条件：全部现标准引用已由另一份单一导航承接、且真实读者迁完之后，由内核维护者同批退 `skills/unit-kernel/skill-bundle.json`、`docs/architecture/move-map.json` 与 `repo-skills.manifest.json` 的登记。
- 维护：被导航技能的权威标题或位置变化时，由同一共享写主在本批同步本文件并回读实际非空正文；改标题的作者不代改本文件。
