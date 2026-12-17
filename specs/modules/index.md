# 模块文档索引

本件只放四列：模块名、业务词、文档指针、状态。

- 规则、唯一合同、代码符号、测试的指针在各自模块文档里，本件不复制。
- 从业务词出发的六种走法写在各模块文档的「六场景怎么用」，本件不另写一份。
- 新增或改动模块时，先按 `skills/module-split/SKILL.md#split-method` 出拆并卡，缺拆并卡不进入实现；再同批补本表一行与 `GLOSSARY.md` 术语；改动模块文档不重渲染本表。

## 索引

| 模块 | 业务词 | 文档指针 | 状态 |
| --- | --- | --- | --- |
| 捕获输出复用（capture-settlement） | 捕获输出复用、回执复用、回执去重、执行验证回执、输出 disposition、同调用同字节 | `specs/modules/capture-settlement.md` | 已标准化：四样指 `src/capture-settlement/**` 与入口装配，P1 提交 `8eaa6251` 回填；文档 owner 见模块文档「状态、owner 与更新触发」 |
| 决策链承诺来源（decision-chain） | 决策链承诺来源、承诺原话、原件读取、自引与派生、旧改示范 | `specs/modules/decision-chain.md` | 已标准化：三层、合同与契约测试落 `src/decision-chain/**` 与 `tests/contract/`，生产检查器读取边与判断边均已切换（2026-12-12）；判断顺序住 `checkCommitment` |
| 状态读取（status begin） | 状态读取、开工材料投影、任务状态、缺件清单、质量词 | 只读历史提案 [示范卡](<../archive/clean-architecture-core-usage-20261210/modules/task-draft-status-projection.md>)（归档只读，`merged=false`，不是现行文档） | 未标准化：当前无现行卡；旧改入口归 T005 |
| 七类公共行为（runtime-facade） | 公共行为、doctor/status/run/review/verify/confirm/authorize | 模块表在 `AGENTS.md#核心模块` 与 `specs/api/contract.md` | 未标准化：旧改入口归 T005 |
| CLI 入口（stage-runtime） | 命令行入口、`--stage`/`--action`、任务上下文 | 模块表在 `AGENTS.md#核心模块` | 未标准化：旧改入口归 T005 |
| 任务读写（task-handle、task-store） | 认证打开任务、facts.jsonl、单写面、持锁 | 模块表在 `AGENTS.md#核心模块` | 未标准化：旧改入口归 T005 |
| 命令采集与写保护（run-command） | 真实命令采集、退出码、回执写保护、命令回执 | 当前无现行卡，仅模块表 [AGENTS 核心模块表](../../AGENTS.md#核心模块)；沿该表 run-command 行找 `captureCommand` 与 `tests/contract/narrow-tool-run-command.test.mjs` 的失败保留断言 | 未标准化：旧改入口归 T005 |
| 存储根（storage-root） | 配置路径、存储根、XDG/HOME | 模块表在 `AGENTS.md#核心模块` | 未标准化：旧改入口归 T005 |
| 阶段与技能退役（build-plan、decision-maker、phase-maker） | 退役工作流、历史复杂只读回放、单一同源代码审查 | `runtime/stage/stage-registry.mjs`、`tests/contract/build-prd-retirement.test.mjs`、归档 `skills/legacy/2026-12-14-original/`；现役代码审合同在 `workflows/build-code/SKILL.md#同源补充轴` | 未标准化：当前无独立模块卡；现役规格/Phase 归 spec-maker 与 spec-plan，同源代码审为 review + simplicity-guard 单包 |

## 状态三态

- **已标准化**：模块文档在本目录，四样指到的符号与入口当场能打开，合同只有一处正本。
- **迁移中**：模块文档已建，但计划中的代码住所尚未落地（本表逐行写明等哪一包、回填点在哪）。
- **未标准化**：还没有本目录文档，只有模块表或归档示范卡；新功能碰到它，要么迁到三层并保旧行为，要么记具名例外（谁批、何时补）。旧改调查、是否迁移与迁移动作归 T005，本表只留入口。
- **归档不是现行**：归档示范卡只保历史入口；索引里只有归档的行按「未标准化」处理并记「当前无现行卡」，不得把归档提案当现行接口、合同或模块卡引用。

## 旧改入口（T005）

上表「未标准化」的模块本轮不迁、不重写；要改它们时先按 `AGENTS.md#旧功能怎么改` 查测试、ADR、调用方与边界，再由 T005 决定是否迁移。本索引不提供迁移方案，也不把「未标准化」当成可绕过模块文档的许可证。选落点前按 `skills/module-split/SKILL.md#split-method` 出拆并卡；缺卡不选落点。
