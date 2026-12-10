# 状态读取（status begin）模块卡

写给：改 `status --action=begin` 的开发者、包 4／6／11 的下一位模块作者、独立审查者与 `p9-card-reader`。
读完要能：说出唯一接口 `projectStatusReadiness`、它要什么输入、第一次验证该跑哪条命令，以及出问题回退到哪一步。

本卡是**示范卡**：描述的是隔离工作树里的**提案接口**，不是已合并的生产接口。七段依次是唯一接口、改前原件与调用者、隔离改造与前后对照、缺件处置、回退点、结构规则与术语导航、验证方式。

## 唯一接口

**交付形态（逐字）**：`interface_status=proposal`、`merge_owner=runtime/task 模块 owner（move-map MT-1-082）`、`merge_deadline=包 6 全量治理开工前`、`merged=false`。主工作树**没有** `runtime/task/status-projection.mjs`；文件只在隔离工作树 `/Users/Hugh/Hugh/Project/p6-isolated-32565c8f`（基线提交 `32565c8fb490e964501a87013418d70b3856157f`）。生产落地由模块 owner 另立任务、另写写集；本卡只交可执行的示范与回退点。

- **模块**：`runtime/task/status-projection.mjs`（隔离工作树，新增）。
- **唯一对外调用符号**：`projectStatusReadiness(input)`（`runtime/task/status-projection.mjs:53`）。同文件还导出 `deriveReadiness`（`:29`）与 `classifyQuality`（`:43`），供模块单测与可执行例子直接调用；生产调用方只有 status 块一个。
- **输入键集（逐字）**：`{stage, cohort, materials, reviewOrigin, reviewResult, assessment}`。
  - `stage`：四个当前阶段词之一（`make-decision`／`build-plan`／`build-code`／`build-prd`）。
  - `cohort`：`pre` 或 `post`，决定缺件基线（`post` 用调用方实际读到的材料键集，其它用历史四件）。
  - `materials`：文件 → 内容或 `null` 的普通对象，由调用方按同一 cohort 读完再传入。
  - `reviewOrigin`、`reviewResult`：调用方已经读到的审查来源与审查结果对象（没有就是 `not_run` 与 `null`）。
  - `assessment`：`build-code` 的可选终末评估对象（有 `status` 就用它的）。
- **输出键集（逐字）**：`{work_status, missing_materials, quality_status}`。
  - `work_status`：`ready` 或 `not_ready`。
  - `missing_materials`：缺件文件名数组。
  - `quality_status`：`unknown`／`unavailable`／`incomplete`（有终末评估时沿用其 `status`）。
- **不变量**：零 import（文件首行到末行没有 `import`）；无 I/O（不读文件、不读时钟、不写 facts）；不改质量语义（`classifyQuality` 只把已读结果映射成原有三个词，不新增第四种）；返回对象冻结；终末评估在场时不读审查结果（沿用改前 `assessment?.status ?? thinQuality` 的短路）。
- **真实调用方只有一个**：`tools/cli/stage-runtime.mjs` 的 status 块（隔离工作树 `:2683`，import 在 `:24`）。CLI 保留材料读取（`thinMaterials`）与审查结果读取（`readReviewResult`，隔离工作树 `:2471`）；投影只做判断。
- **旧 DTO 键不变**：`work_status`／`missing_materials`／`quality_status` 名字与取值照旧，返回对象键顺序也照旧（改前/改后整份 JSON 逐字节相等即证，见第 3 段）。
- **自核命令**：`grep -n 'projectStatusReadiness' tools/cli/stage-runtime.mjs`（隔离工作树）应命中 import 与调用两处；`test -e runtime/task/status-projection.mjs` 在隔离工作树退 `0`、在主工作树退 `1`。

## 改前原件与受影响调用者

改前以隔离工作树的基线 `32565c8fb490e964501a87013418d70b3856157f` 为准（卡面写的 `5d26676a` 是写作时快照，行号随 P1/P2 落地漂移，只作定位、不作契约）。复跑时主工作树 HEAD 已推进到 `3d9aa3fd`；`git diff --name-only 32565c8f..3d9aa3fd` 只含 `skills/stage-close/SKILL.md` 与 `tests/contract/stage-evidence-contract.test.mjs`，不涉及本卡比较的文件，改前/改后仍逐字节相等。

| 改前原件 | 位置（主工作树） | 它做什么 |
| --- | --- | --- |
| status 块 | `tools/cli/stage-runtime.mjs:2669-2691` | 读 facts、读材料、算缺件与质量词，拼 status JSON |
| `thinMaterials` | `tools/cli/stage-runtime.mjs:1906-1917` | 按 cohort 读材料内容（I/O，本次保留） |
| `thinQuality` | `tools/cli/stage-runtime.mjs:2467-2482` | 路径校验＋读审查结果（I/O）＋质量词判断（判断） |
| `derivePhaseProgressStatus` | `tools/cli/stage-runtime.mjs:1107-1120` | 进度游标投影；本次未动 |

**受影响调用者（每条带 `文件:行`）**：

- 生产入口：`tools/cli/stage-runtime.mjs:2669`（`command === "status"`），公共路由在 `runtime/interface/runtime-facade.mjs` 的 `status` 分支。
- 文档调用点：`workflows/build-code/SKILL.md:136`（开工第一步的公共身份命令）。
- 消费 status 输出的具名测试：`tests/contract/stage-evidence-contract.test.mjs:241`（`public verify and status preserve current command evidence`）。**注意**：该测试在隔离树基线 `32565c8f` 里不存在（当时未提交；`git show 32565c8f:tests/contract/stage-evidence-contract.test.mjs | grep -c` 为 `0`），所以隔离树不带它；它在主工作树（现 HEAD `3d9aa3fd` 已含）单独跑，作第二重证据。
- 另一处文档级断言：`tests/contract/design-port-flow.test.mjs:69` 仍按 `stage-runtime.mjs status --action=begin` 取命令。
- 旧输出原件：`quality/evidence/convergence/E/acceptance/AC-E-001/e-status-before.json`（改前整份 status JSON，sha256 `81f0c73d…3296`（隔离树基线 `32565c8f` 下的原始捕获；复跑时主工作树已到 `3d9aa3fd`，同一对照为 `828f6442…982f`，两份都逐字节相等））。

## 隔离改造与前后对照

- 隔离工作树：`/Users/Hugh/Hugh/Project/p6-isolated-32565c8f`，detached 在 `32565c8fb490e964501a87013418d70b3856157f`（基线；主工作树后来推进到 `3d9aa3fd`，差异不涉及本改造）；`git status --short` 只有 `M tools/cli/stage-runtime.mjs` 与 `?? runtime/task/status-projection.mjs`。原件：`quality/evidence/convergence/E/acceptance/AC-E-001/e-isolated-worktree.txt`、`e-isolated.diff`。
- **主对照**：同一任务根、同一 cwd、同一 argv 跑改前（主工作树脚本）与改后（隔离树脚本）。整份 JSON 逐字节相等：两边 sha256 都是 `81f0c73d468561a7eef4b2536de4862ea5e1e6ed18c9911ecc250bfacac73296`（`32565c8f` 基线的原始捕获；在 `3d9aa3fd` 上复跑同一对照为 `828f6442638a7eb3a120a637106c69cc06dc6d058dcf085778ee4819c2b4982f`，仍逐字节相等）；输入 `facts.jsonl` 两次读到的 sha256 都是 `9e344044…10b2`。原件：`e-status-before.json`、`e-status-after.json`。
- **七种现状**（独立 Git 夹具 `/Users/Hugh/Hugh/Project/p6-status-fixture`，独立 repo／工作树／存储根）逐字节相等：

| 场景 | `work_status` | `missing_materials` | `quality_status` | 改前/改后 |
| --- | --- | --- | --- | --- |
| build-code 材料齐 | `ready` | `[]` | `unknown` | 逐字节相同 |
| build-code 缺 `spec.md` | `not_ready` | `["spec.md"]` | `unknown` | 逐字节相同 |
| 审查 conducted、结果 `available` | `ready` | `[]` | `incomplete` | 逐字节相同 |
| 审查 conducted、结果文件不存在 | `ready` | `[]` | `unknown` | 逐字节相同 |
| 审查 `unavailable` | `ready` | `[]` | `unavailable` | 逐字节相同 |
| build-plan（只需 decision-log） | `ready` | `[]` | `unknown` | 逐字节相同 |
| make-decision（不需材料） | `ready` | `[]` | `unknown` | 逐字节相同 |

- **反例**：在隔离树副本把 `work_status` 的 `not_ready` 分支写死成 `ready`，同一缺件输入下与基线**不等**（`work_status` 变 `ready`、`missing_materials` 仍是 `["spec.md"]`）；恢复备份后七场景重新全部相等。原件：`e-status-red-not-ready.json`。
- 三条具名 status 用例在隔离树绿（`Tests 3 passed | 215 skipped`，退出 `0`）：`e-status-tests-isolated.stdout`。
- 七种现状的完整 stdout 合订：`e-status-scenarios.json`（从 `/tmp` 复制进证据包，可离线重算）。
- 完整步骤与命令：`quality/evidence/convergence/E/acceptance/AC-E-001/e-status-diff.md`。

## 缺件处置

五类缺件各写四件：现状读数、owner、停在哪、授权例外。现状用命令读数证明，不靠回忆。

| 缺件 | 现状（本卡写时的读数） | owner | 停在哪 | 授权例外 |
| --- | --- | --- | --- | --- |
| C 的模块知识卡协议未落 | 已落：`grep -c '模块知识卡' skills/knowledge-graph/SKILL.md` → `3`，`## 从业务问题查模块（模块知识卡）` 在 `:60` | C 作者 | 若未落，第 6 段不写知识卡链接，只留本节说明 | 主会话 |
| D 的六条路径回执未产生 | 已产生：`quality/tests/` 有 `d-a-*`…`d-f-*` 本次回执；D 命名测试在 `tests/contract/stage-evidence-contract.test.mjs:241` | `p-d-impl` | 若未落，停第 7 段的 `verify → status` 组冒烟，记 `incomplete` | 主会话 |
| A 的开工页未执行 | 已落：`grep -c '## 从业务问题查模块' AGENTS.md` → `1`，其「找什么→只认这里」表在 `AGENTS.md:47-53` | P-E 实施者 | 若未落，停 AGENTS 条目（任务 4），不改 A 正文 | 主会话 |
| D6 例子里的旧 cwd 失效 | 本任务工作树可用；D6 原文的 cwd 指向 `clean-architecture-module-boundary-20261209`，四份输入按本任务工作树重跑 | P-E 实施者 | 四字段读回改用本工作树，原件落 `AC-E-004` | 无需例外（重跑即可） |
| 既有 e2e 红（card-04、card-10） | 只列基线，不记本次引入、不记本次通过 | 原 e2e owner | 第 7 段只写基线读数，不阻塞本卡 | 无需例外（不在本包写集） |

- 「保留现状」不是「以后再说」：每条都写了谁接手、从哪一步继续；读数一变就重读本表。

## 回退点

| 回退对象 | 命令 | 说明 |
| --- | --- | --- |
| 整个隔离改造 | `git worktree remove --force /Users/Hugh/Hugh/Project/p6-isolated-32565c8f` | 丢弃隔离工作树即回到未改造状态 |
| 只回退 CLI 一处 | `git -C /Users/Hugh/Hugh/Project/p6-isolated-32565c8f checkout -- tools/cli/stage-runtime.mjs` | 保留新模块也可以，CLI 回到改前字节 |
| 只删新模块 | `rm /Users/Hugh/Hugh/Project/p6-isolated-32565c8f/runtime/task/status-projection.mjs` | 配合上一条一起用 |
| 主工作树 | 无需回退 | 本卡与隔离改造都没有改主工作树 `runtime/`、`tools/`、`tests/`；交付前用 `git status --short` 对照 |

- 基线提交：`32565c8fb490e964501a87013418d70b3856157f`；隔离树 `git rev-parse HEAD` 即此值。主工作树在收口推进到 `3d9aa3fd`，两提交差异不涉及被对照文件。
- 将来若合并：回退点是合并提交的父提交，不是本卡。
- **删除条件**：当 `status --action=begin` 的 readiness/quality 判断统一由另一份具名投影承担、且本文件零调用方时删除；删除前须保留同输入前后对照与三条具名用例。登记条件：本文件未登记 `docs/architecture/move-map.json`（该文件不在本 Phase 写集），登记由 `runtime/task` 模块 owner 在合并时补；卡面 `merge_owner` 的 `MT-1-082` 是 task-store 条目的编号，沿用卡面字符串、不另立新编号。

## 结构规则与术语导航

**三条规则（每条给一个模块内实例行）**：

1. **领域只做判断**（`specs/backend/architecture.md:17` 规则一）：`runtime/task/status-projection.mjs:53` 的 `projectStatusReadiness` 只吃普通对象、返回普通对象；文件里没有 `readFileSync`、没有路径、没有时钟。
2. **内侧声明接口**（`specs/backend/architecture.md:25` 规则二）：`:29` `deriveReadiness` 与 `:43` `classifyQuality` 的入参、返回、缺键都用普通值声明；非法 `materials` 抛具名 `TypeError`，不吞成默认值。
3. **技术留外侧、入口唯一装配**（`specs/backend/architecture.md:49` 规则四）：`tools/cli/stage-runtime.mjs:2471` 的 `readReviewResult` 与 `thinMaterials` 保留全部文件读取与身份拒绝；`:2683` 一次装配投影。零 import 的可执行检查在 `quality/tests/e-demo-example.mjs`（`zero_import` 布尔）。

- 业务在内、技术在外：状态判断住 `runtime/` 内层，CLI 只装配；依赖朝里，内层不反向 import 外层。
- 不改质量语义：`:43` 的 `classifyQuality` 三词映射与改前 `thinQuality` 的尾部逐词一致；七场景 s3/s4/s5 的改前/改后输出相等就是反例检查。

**导航（每条可打开）**：

- 后端五条规则：`specs/backend/architecture.md` 的「专业规则与失败边界」（规则一在 `:17`）。
- 接口合同写法：`specs/api/contract.md` 的「捕获输出复用合同的正本」（`runtime/interface/output-reuse.mjs` 的五要素样板）。
- 模块知识卡协议：`skills/knowledge-graph/SKILL.md#模块知识卡`（C 已落；从一句业务问题出卡）。
- 开工页入口：`AGENTS.md` 的「从业务问题查模块」表末「已标准化的模块」一行。
- 术语：`GLOSSARY.md` 的「状态读取（status begin）」条（▶ 本卡与 `tests/contract/status-derivation.test.mjs`）。
- 本卡：`specs/clean-architecture-core-usage-20261210/modules/task-draft-status-projection.md`。
- 用例：`tests/contract/status-derivation.test.mjs`（三条具名用例，整文件 218 例）。

## 验证方式（含端到端）

所有命令的 cwd 都写清：可执行例子在任务根；三条具名/整文件单测与模块探针在隔离工作树（投影符号在那里）；D 命名测试与 e2e 在主工作树。

| 层 | 命令 | 期望 |
| --- | --- | --- |
| 可执行例子 | `node quality/tests/e-demo-example.mjs`（cwd＝任务根） | 退出 `0`，`ok: true`，`zero_import: true`；三种输入（ready／not_ready／审查 incomplete）期望值全中 |
| 单测（三条具名） | 见本表下方命令块（cwd＝隔离工作树；`-t` 的竖线不加反斜杠） | `3 passed`，退出 `0` |
| 单测（整文件） | `npm exec --offline -- vitest run tests/contract/status-derivation.test.mjs`（cwd＝隔离工作树） | 本次未跑完：收口时限内停跑，**不记通过**；恢复条件＝下一消费者在隔离树重跑整文件并要求全绿退出 `0` |
| 模块探针 | `node --input-type=module -e "const {projectStatusReadiness}=await import('/Users/Hugh/Hugh/Project/p6-isolated-32565c8f/runtime/task/status-projection.mjs');console.log(JSON.stringify(projectStatusReadiness({stage:'build-code',cohort:'pre',materials:{'spec.md':' '}})))"` | 输出 `not_ready` 与四件缺件 `["decision-log.md","spec.md","plan.md","tasks.md"]`（该输入只给 `spec.md`，其余三件按缺件算）；另换输入实测：`materials` 齐 → `ready`；`reviewOrigin:'conducted'` 且无 `reviewResult` → `unknown`；`reviewOrigin:'conducted'` ＋ `reviewResult:{status:'available'}` → `incomplete`；`assessment:{status:'pass'}` → `pass` |
| 端到端（本次改动边） | `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t 'public verify and status preserve current command evidence'`（cwd＝主工作树；隔离树基线 `32565c8f` 没有它，主工作树现在有） | 退出 `0`（组冒烟细节见 `AC-E-002`） |
| 端到端（既有整链） | `npm exec --offline -- vitest run tests/e2e/stage-runtime-five-stage-e2e.test.mjs`（cwd＝主工作树） | 期望 `29 passed`、退出 `0` |
| 基线（只列不判） | `npm exec --offline -- vitest run tests/e2e/card-04-real-entry-chain-e2e.test.mjs`、`… card-10-current-consumer-e2e.test.mjs` | 只记退出码与失败签名；不记本次引入、不记本次通过 |

三条具名用例的逐字命令（复制即跑；竖线不加反斜杠）：

```text
npm exec --offline -- vitest run tests/contract/status-derivation.test.mjs -t 'discloses actual material presence|reads old row fields|keeps absent named review'
```

- **命令顺序**：先跑模块探针与可执行例子（快、纯），再跑三条具名用例，再整文件，最后 e2e；任何一步非 `0` 停在对应层，不带病报完成。本次整文件因收口时限停跑，记作覆盖缺口（owner＝下一消费者），不冒通过。
- **为什么这些命令够**：唯一接口有例子与探针；判断分支有七场景前后对照；真实调用有具名测试与五阶段整链；质量语义有改前/改后逐字节相等。
- **覆盖上限**：不证合并后的主管线（本卡是 `proposal`）、不证其它模块、不证 `terminal_assessment` 的独立夹层、不修既有 e2e 红。
