# 捕获输出复用（capture-settlement）模块文档

写给：要判断「这次执行验证的输出能不能复用上次回执」的新功能作者、写测试的人、审查者，以及从 `specs/modules/index.md` 点进来的读者。
读完要能：说清这个模块管什么、不管什么；把四样（业务规则、调用入口、执行步骤、唯一合同）各指到一个当场能打开的符号；按六场景任选一条真实走一遍；知道改这块时要同批更新什么。

本件只放指针，不复制业务规则正文，也不复制唯一合同的五要素；规则与字段的正文只在代码符号里读。

## 状态、owner 与更新触发

- **状态**：已标准化（2026-12-10 回填；锚点取自 P1 提交 `8eaa6251`）。四样全部指向 `src/capture-settlement/**` 与入口装配的真实符号；旧路径只剩兼容 re-export，没有任何待回填的占位锚。
- **owner**：capture-settlement 模块 owner（本档写主，持久角色，不随某个 Phase 实例退役）。
- **删除条件**：本模块三层被 T005 迁走、退役或改由另一处正本承载时，同批删本档、`specs/modules/index.md` 的本行、`tests/contract/module-docs-contract.test.mjs` 与 `AGENTS.md`／`GLOSSARY.md` 的对应指针；删除前先确认没有下游仍按本档取四样。
- **最近核对**：2026-12-12，本任务 P2/T001–T003；P3 修复 `2efcd7b3`/`cfa80232` 后在 HEAD `801eea74` 按当前 `stage-runtime` 字节重算入口行号（2873/3062/2852/2900），并把场景六两条规则链接改为相对模块卡可打开的 `../backend/`、`../api/`（同一文档契约测试复核）。
- **更新触发**（任一发生即同批改本档并重跑「测试」节的漂移检查）：
  1. `CAPTURE_SETTLEMENT_CONTRACT` 或 `classifyCaptureOutput` 的输入、返回、错误码变化；
  2. 真实入口或 `createSettleCaptureOutput` 的取数、判断、写回次序变化；
  3. 本档「锚指纹」表里任一符号的切片字节变化；
  4. 依赖边增删（谁 import 谁）；
  5. 测试文件增删或 oracle 改名；
  6. 本模块名或索引路径变化（此时同批改 `AGENTS.md` 的模块行与 `GLOSSARY.md` 的术语，两处删掉或改成打不开的路径时同一条检查红）。

## 模块边界

- **一句话**：判断一次新执行能否复用上一次捕获的输出；domain 只返回分类结果，disposition 文本由用例按结果拼装；不拥有读回执、取字节、拼路径、写回执。
- **住哪**：判断与合同住 `src/capture-settlement/domain/reuse-rule.mjs`；用例住 `src/capture-settlement/usecases/settle-capture-output.mjs`；端口声明住 `src/capture-settlement/ports/capture-settlement-port.mjs`；读适配器住 `runtime/interface/capture-settlement-receipts.mjs`；写实现住 `runtime/interface/run-command.mjs`；唯一装配在 `tools/cli/stage-runtime.mjs`。旧路径 `runtime/interface/output-reuse.mjs` 只是只 re-export 四个符号的兼容桶，不是第二份正本。
- **管什么**：判定「同一次调用、同一份字节、同一候选引用」才有资格复用；失败、超时、取消永不判复用；候选选择是显式优先、否则用上一次回执的 `output_ref`。
- **不管什么**：候选路径安全、回执发布、字节落盘、disposition 文本拼装对象都在外侧或别的 owner；本模块不读环境、不发 IO。

## 四样指到代码

### 业务规则 → domain 符号

- `classifyCaptureOutput`：复用判定的唯一分类器（`src/capture-settlement/domain/reuse-rule.mjs:143`）。
- `isSameInvocation`：两次调用是否同一件事（`src/capture-settlement/domain/reuse-rule.mjs:152`）。
- `isSameBytes`：两份字节是否相同（`src/capture-settlement/domain/reuse-rule.mjs:161`）。
- `selectCandidateRef`：候选引用选择（`src/capture-settlement/domain/reuse-rule.mjs:173`）。
- 四个符号都零 import、只吃普通数据；判定条件、原因词与错误码的正文只在符号里读，本档不复述。
- 旧路径兼容桶 `runtime/interface/output-reuse.mjs:5` 只 re-export 前四个符号中的合同与三个判断符号，不含 `selectCandidateRef`；要选候选请直接 import domain。

### 调用入口 → 真实入口

- 入口命令（真实入口，不是测试）：

  ```text
  node tools/cli/stage-runtime.mjs verify --action=execute --stage=build-code --project=<项目> --task=<任务> --task-path=<任务根> --input=<输入 JSON>
  ```

- 代码位置（行号随入口改动漂移，以符号为准）：`tools/cli/stage-runtime.mjs:2873` 仅在输入带 `output_ref`／`receipt_ref` 时构造结算、`:1181` 是唯一装配 `captureOutputSettlement`（建读适配器与用例）、`:26`／`:27` 引入读适配器与用例；公开行为名在 `runtime/interface/runtime-facade.mjs:8` 的七类清单里（`verify`）；公开分派是 `tools/cli/stage-runtime.mjs:3062` 的 `"verify:execute": "capture-tests"`。
- 不是入口：`createSettleCaptureOutput`（它是用例）、任何测试文件、任何 Markdown。

### 执行步骤 → 用例

- 用例：`createSettleCaptureOutput`（`src/capture-settlement/usecases/settle-capture-output.mjs:24`）。
- 步骤：**取数**（经 `CAPTURE_SETTLEMENT_PORT`（`src/capture-settlement/ports/capture-settlement-port.mjs:6`）声明的读能力，由读适配器 `createReceiptFilePort`（`runtime/interface/capture-settlement-receipts.mjs:16`）实现：读候选回执与两处字节）→ **判断**（调用 domain 的 `classifyCaptureOutput`）→ **写回**（需要时经写端口 `publishReceipt`，实现是 `createReceiptPublisher`（`runtime/interface/run-command.mjs:278`）的 `publishReceipt`，`:288`）。
- 端口校验：`assertCaptureSettlementPort`（`src/capture-settlement/ports/capture-settlement-port.mjs:15`）；写实现内部仍走 `settleOutputReference`（`runtime/interface/run-command.mjs:240`）与原子发布，路径安全与不变量不在用例里。

### 唯一合同 → CAPTURE_SETTLEMENT_CONTRACT

- 正本符号：`CAPTURE_SETTLEMENT_CONTRACT`（`src/capture-settlement/domain/reuse-rule.mjs:31`）；五要素由该符号自己声明，本档只放指针，不复制字段、取值与原因词。
- 复用字段角色：`semantics.reused` 只认 `priorReceipt.output_ref` 这一个字段；本档「管什么」按同一字段名写「上一次回执的 `output_ref`」，分类器按 `input.priorReceipt.output_ref` 读取。字段改名时同批改合同、分类器、本档与指纹；旧词只留在兼容说明或注释不算同步。
- 旧路径 `runtime/interface/output-reuse.mjs:5` 保留四个符号的兼容 re-export，加载校验只拒自相矛盾的副本，不拒 re-export；第二份正本由漂移检查在 `runtime`、`src`、`tools`、`core`、`scripts` 的 `.mjs` 上的唯一性断言抓（`ORACLE-DOC-003`）；`workflows`、`contracts` 与 `.js` 不在该断言范围，属已知覆盖上限。
- 反查口径：给 `runtime/interface/output-reuse.mjs` 这条精确路径时，职责登记没有单独 `module_doc`，读者要经它的 responsibility 回到 `src/capture-settlement/domain/reuse-rule.mjs` 条目再取本卡（已知三跳）；两条 domain 主文件是两跳，兼容桶不另立第二张卡。
- 读法：`specs/api/contract.md` 的「捕获输出复用合同的正本」段；冲突判法同段。
- 调用方与测试引用同一符号：`runtime/interface/run-command.mjs:10` 从旧路径 import `isSameBytes`（写保护复用同一份字节比较）；`tests/contract/clean-architecture-contract.test.mjs:91` 与 `tests/contract/clean-architecture-capture-compat.test.mjs:20` 读 `CAPTURE_SETTLEMENT_CONTRACT`；`tests/contract/stage-evidence-contract.test.mjs:186` 的 `ORACLE-CAPTURE-CONTRACT-PUBLIC` 断言公开入口的 disposition。
- 合同变更时：先用 `specs/api/contract.md` 的冲突判法判断是「加载期拒认」还是「行为跟随」；两种都不许在文档或调用方各留一份副本。

## 依赖与为什么

| 方向 | 对象 | 类型 | 为什么 |
| --- | --- | --- | --- |
| 向内依赖 | `src/capture-settlement/domain/reuse-rule.mjs` | 零 import 内层 | 判定必须可单测、不读环境、不发 IO；依据 `specs/backend/architecture.md` 规则一 |
| 端口依赖 | `src/capture-settlement/usecases/settle-capture-output.mjs` → `src/capture-settlement/ports/capture-settlement-port.mjs` | 内侧声明接口 | 用例只认能力名与形状，不认文件系统；依据规则二 |
| 用例依赖 | `createSettleCaptureOutput` → `classifyCaptureOutput` | 合同入口边 | 用例只编排取数与写回，判断只走一处；依据规则三 |
| 读适配器 | `runtime/interface/capture-settlement-receipts.mjs` → 端口 | 外侧实现 | 路径安全与错误文本留在适配器，不搬进用例；依据规则二、规则四 |
| 写保护依赖 | `runtime/interface/run-command.mjs:10` → `isSameBytes` | 公开接口边 | 写保护要复用同一份字节比较，而不是复制一份比较代码；依据规则二、规则四 |
| 入口装配 | `tools/cli/stage-runtime.mjs:1181`、`:2873` | 唯一装配点 | 是否构造结算、注入谁，只在入口决定一次；依据规则四 |
| 被依赖 | CLI `verify` 入口、合同测试、规则测试 | 真实消费者 | 「测试不是唯一调用方」的反例基线；依据规则三、规则五 |

- 为什么不是「入口里直接写判断」：判断一旦回到入口内联代码，就无法单测、无法被两个入口共享，违反规则一。
- 为什么不是「另建一个合同副本给文档用」：合同只允许一处正本；副本在 import 期被加载校验拒认（`OUTPUT_SETTLEMENT_CONTRACT_INVALID`）。

## 测试

| 面 | 命令 | oracle | 判什么 |
| --- | --- | --- | --- |
| 内层纯判断 | `node --test tests/contract/clean-architecture-contract.test.mjs` | `ORACLE-CAPTURE-CONTRACT` | 合同五要素在场、分类器正负例、冲突副本被拒 |
| 三层与用例 | `node --test tests/contract/clean-architecture-capture-layers.test.mjs tests/contract/clean-architecture-capture-usecase.test.mjs` | `ORACLE-MOD-001`、`ORACLE-MOD-003` | 层与依赖、装配唯一、用例恰一次写回 |
| 旧路径兼容 | `node --test tests/contract/clean-architecture-capture-compat.test.mjs` | `ORACLE-MOD-002` | 旧路径导出同引用、旧行为与旧退出码不变 |
| 规则反例 | `node --test tests/contract/clean-architecture-rules.test.mjs` | `ORACLE-RULES-D2①` 至 `ORACLE-RULES-D2④` | 判断不许搬进适配器、内层不许反向依赖、真实调用不许消失 |
| 公开入口 | `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t 'ORACLE-CAPTURE-CONTRACT-PUBLIC'` | `ORACLE-CAPTURE-CONTRACT-PUBLIC` | 正常、复用、错配三情形按合同给 disposition |
| 本档漂移 | `node --test tests/contract/module-docs-contract.test.mjs` | `ORACLE-DOC-001`、`ORACLE-DOC-002`、`ORACLE-DOC-003` | 四样可打开、索引可走通、锚指纹未漂移 |

- 测试文件不是入口；只用测试证明「模块被用到」不算数，真实调用方见上一节。
- 检查覆盖：`ORACLE-DOC-001` 从本档四样小节取坐标并核真实行角色（含同文件简写与公开分派），另核场景六五个起点的角色；`ORACLE-DOC-002` 核索引四列与职责登记的两跳反查；`ORACLE-DOC-003` 核锚指纹、入口构造四种输入与合同字段角色。覆盖上限：注释、兼容桶同名、四样与场景六之外的散文引用不满足实际角色；行号从本档取，不在断言里冻结。
- 证据写到任务原件，不写进本档；本档只给命令与判定器名。

## 六场景怎么用

每个场景五件：真实输入、操作、可观察结果、失败反例、观察者。六条都要能各走一遍，不能拿其中三条代表六条。

- 六份证据落任务库 `quality/evidence/build-code/P2/acceptance/AC-DOC-003/scenes/<scene>/`，每个目录固定五件：`input.md`（真实输入原件或路径）、`command.txt`（原命令）、`output.txt`（原输出）、`counterexample.txt`（反例那次运行的输出）、`observer.md`（观察者原答）。
- 观察者必须写出自己的角色名与读到的原句，不能只写「审查者」；没有回读文件按缺件算。

### 场景一：新功能调研（从一句业务问题找到模块）

- **真实输入**：业务问题「执行一条命令后，这次的输出能不能复用上次的回执？」，业务词取「捕获输出复用」。
- **操作**：`grep -n '捕获输出复用' specs/modules/index.md` → 打开本档「四样指到代码」→ `grep -n 'export function classifyCaptureOutput' src/capture-settlement/domain/reuse-rule.mjs`。
- **可观察结果**：索引命中本模块行；本档四样各指到一个当场能打开的符号；符号 grep 命中 1 行。读者能说出「模块＝capture-settlement、规则符号＝`classifyCaptureOutput`、入口＝verify 的 `--action=execute`」。
- **失败反例**：把业务词换成索引里没有的「回执签名」，`grep -n '回执签名' specs/modules/index.md` 0 命中时，正确结果是「索引未覆盖该词，回业务词列补词」，不是新造一个模块、也不是拿归档示范卡冒充现行文档。
- **观察者**：没读过本档的独立读者 `p2-doc-reader`。

### 场景二：前期测试（改判定前先找到该跑的测试）

- **真实输入**：要改 `classifyCaptureOutput` 的复用判定，先找测试面。
- **操作**：按「测试」节跑两条命令——`node --test tests/contract/clean-architecture-contract.test.mjs` 与 `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t 'ORACLE-CAPTURE-CONTRACT-PUBLIC'`。
- **可观察结果**：两条命令各给出真实退出码；读者能说出「内层正负例在合同测试、真实入口三情形在公开入口测试」两层面。
- **失败反例**：只跑内层单测、不跑公开入口，看到全绿就以为改对了——入口断链与 disposition 变化都不会被发现。
- **观察者**：未参与实现的独立测试子代理 `p2-independent-tester`。

### 场景三：依赖查询（谁在用这个符号）

- **真实输入**：「谁依赖 `isSameBytes`？」
- **操作**：`git grep -n 'isSameBytes' -- src runtime tools tests workflows`（必须含 `src`，否则 domain 定义处不可见）。
- **可观察结果**：命中分三类——domain 定义处（`src/capture-settlement/domain/reuse-rule.mjs:161`）、旧兼容桶 re-export、写保护调用处与规则测试 import 处；逐条标「生产调用／测试调用」，动态导入与字符串拼接单列未知。
- **失败反例**：只查符号名得到 0 命中就写「不存在」；或把测试 import 当成生产调用，据此说「有人在用」。
- **观察者**：独立审查者 `p2-standards-reviewer`。

### 场景四：组件使用（在新代码里正确调用）

- **真实输入**：另一模块要判断「这份输出能否复用」，手上只有本档与仓库。
- **操作**：业务判断调用「业务规则」符号 `classifyCaptureOutput`；「唯一合同」的 `CAPTURE_SETTLEMENT_CONTRACT` 只作断言依据 import，不用它执行判断。跑一条最小例子：

  ```text
  node --input-type=module -e "import {classifyCaptureOutput} from './src/capture-settlement/domain/reuse-rule.mjs'; console.log(JSON.stringify(classifyCaptureOutput({priorReceipt:{output_ref:'a.output',slug:'s'},observedInvocation:{slug:'s'},candidateRef:'a.output',previousBytes:new Uint8Array([1]),freshBytes:new Uint8Array([1])})))"
  ```

- **可观察结果**：输出 `{"kind":"reused","outputRef":"a.output"}`；调用方没有复制合同，也没有自己写比较逻辑。
- **失败反例**：调用方复制一份合同对象或自己写字节比较——合同测试的冲突副本会在 import 期被拒（`OUTPUT_SETTLEMENT_CONTRACT_INVALID`），复制比较代码则过不了规则测试的「判断不许搬进适配器」。
- **观察者**：下一位模块作者（独立读者）`p2-doc-reader`。

### 场景五：组件更新（改代码必须同步文档）

- **真实输入**：要改 `classifyCaptureOutput` 的判定顺序或原因词。
- **操作**：在整仓临时副本里先改代码（不改真实工作树），跑 `node --test tests/contract/module-docs-contract.test.mjs`；然后按「更新触发」改副本里的本档与锚指纹，最后重跑同一命令。
- **可观察结果**：副本里改完代码、未改文档时检查为红并点名漂移的锚；改完文档后同一条命令转绿。两段真实输出都留在任务原件，真实工作树前后字节不变。
- **失败反例**：只改代码、文档不动，检查仍然绿——那说明漂移检查失效，此时不能声称「已同步」；「链接有效」不等于「语义未漂移」。
- **观察者**：独立审查者 `p2-standards-reviewer`。

### 场景六：行为验证（用真实入口验证结果）

- **真实输入**：真实入口的三组输入（正常跑、复用跑、错配跑），每组是一个 `input.json`，形状与 `inputs/normal.input.json` 一致：`{"argv":["node","-e","console.log(1)"],"slug":"p2-scene-six"}`；复用跑把上一次的 `receipt_ref`/`output_ref` 填回，错配跑填另一个 `output_ref`；原件落任务库 `quality/evidence/build-code/P2/acceptance/AC-DOC-003/scenes/behavior-verification/`。注意：下条命令在测试内自建同形 fixture，不直接读这三份文件，所以观察者要另做一次同形比对并在 `observer.md` 写明。
- **操作**：跑 `npm exec --offline -- vitest run tests/contract/stage-evidence-contract.test.mjs -t 'ORACLE-CAPTURE-CONTRACT-PUBLIC'`（它驱动真实 CLI 链，不是纯函数）。
- **可观察结果**：正常跑无 `output_disposition`；复用跑得到 `reused: <output_ref> (same bytes)`；错配跑得到 `deduplication: unknown (...)`；退出码 0。
- **失败反例**：错配的 `receipt_ref` 仍被判 `reused`，说明合同被绕过——此时停，回合同 owner，不把绿当通过。
- **观察者**：未参与实现的独立测试者 `p2-independent-tester`。

<a id="verify-command-evidence"></a>
**相邻用法：子命令失败后去哪读原输出**

- **业务动作**：`capture-tests`（`verify --action=execute` 的子命令分支）失败时，沿同一认证任务读本次 `output_ref` 的原件；失败退出码、回执和阶段事实都来自同一次执行，不用测试或摘要替代。
- **原规则**：后端域的失败边界与恢复责任人在 [专业规则与失败边界](<../backend/architecture.md#专业规则与失败边界>)；接口域的失败语义与原始退出留存见 [专业规则与失败边界](<../api/contract.md#专业规则与失败边界>)。
- **限定入口**：`runtime/task/task-handle.mjs:116` 的 `openTask().captureCommand` 是唯一受认证的采集 handle；`tools/cli/stage-runtime.mjs:2852` 的 `capture-tests` 分支从输入校验走到 `tools/cli/stage-runtime.mjs:2900` 的 `return captured;`，中途经 `context.task.captureCommand(...)` 与 `recordBuildCodeCommandEvidence(...)`。私有采集器 `runtime/interface/run-command.mjs` 是可注入写实现的采集者，不是能直接接 `recordDir` 的公共 handle；本卡不为它宣称已有模块卡。
- **目标断言**：`tests/contract/card05-runtime-target-behavior.test.mjs:113` 的完整用例名 `N1 target: public verify preserves real nonzero receipt and summarizes it in stage evidence`。
- **原件读法**：按 `GLOSSARY.md#quality-facts-and-originals` 的「质量事实与原件」读本次回执的 `output_ref` 字节；同一失败 7 的 CLI、回执与阶段事实应能互相对上。
- **不接受**：只给 N1 测试名而删掉上面的命令业务动作；把私有 `captureCommand` 当公共 handle；拿归档候选表或历史回执顶替本次原件。

## 锚指纹（更新触发用）

每行是一个漂移锚：`起` 与 `止` 是行首正则（`止` 那一行不含在切片内），切片按 UTF-8 逐字节算 sha256。改到切片内任一行，漂移检查即红，必须同批改本档并重算指纹。

锚集规则：四样指向的符号（业务规则、入口装配、执行步骤、唯一合同）＋合同校验助手＋读适配器＋写保护＋入口构造，当前十一组；四样新增或改名时同批加/删本表行并改测试的锚名集合。入口装配、入口构造与读适配器各一行，防止「执行步骤」只守判断不守取数，或入口守卫被改成两个引用都要。

| 锚 | 文件 | 起（行首正则） | 止（行首正则） | 当前切片 sha256 |
| --- | --- | --- | --- | --- |
| 顶层常量 | `src/capture-settlement/domain/reuse-rule.mjs` | `^const INVOCATION_FIELDS` | `^export const CAPTURE_SETTLEMENT_CONTRACT` | `a86fc7a51a7ff84e1fdcebbb3f8c430c630e2b43f1c38226674fdb9f2e6d1e27` |
| 合同对象 | `src/capture-settlement/domain/reuse-rule.mjs` | `^export const CAPTURE_SETTLEMENT_CONTRACT` | `^function contractCode\(` | `1336a6959e2d0a9169abde0c553713e9ec733ab3ce53e2e99fab3191d34a54a6` |
| 合同校验助手 | `src/capture-settlement/domain/reuse-rule.mjs` | `^function contractCode\(` | `^function assertClassifierInput\(` | `c7b707c9e4c9237b2fd84c0006c3054aedba9d169c4b035aff964510252caa2d` |
| 入参校验 | `src/capture-settlement/domain/reuse-rule.mjs` | `^function assertClassifierInput\(` | `^export function classifyCaptureOutput\(` | `db5d2054cad75a8152bc027d6bdc49faedb54ca4747e722f6711009c94e83717` |
| 分类器 | `src/capture-settlement/domain/reuse-rule.mjs` | `^export function classifyCaptureOutput\(` | `^export function isSameInvocation\(` | `7a8d44839fe665d47dc286dfd638ef504903bc8368c29e918eba9c34602875df` |
| 谓词与候选 | `src/capture-settlement/domain/reuse-rule.mjs` | `^export function isSameInvocation\(` | `EOF` | `1b3e48f6ed1fb28fd30f7d892864885019fc3982dba8c897eccdf9c1b80fe282` |
| 端口声明 | `src/capture-settlement/ports/capture-settlement-port.mjs` | `^export const CAPTURE_SETTLEMENT_PORT` | `^export function assertCaptureSettlementPort` | `24f148a2773de3cca8ccc1da9047c2d046095e56f8a60269dbd017a0c40f0ad9` |
| 读适配器 | `runtime/interface/capture-settlement-receipts.mjs` | `^export function createReceiptFilePort` | `EOF` | `9b2ea4b3f630062e10befd6727a10b71171e5e57b99f24e17257870355412ee9` |
| 用例 | `src/capture-settlement/usecases/settle-capture-output.mjs` | `^export function createSettleCaptureOutput` | `EOF` | `fb1ce86777350e58f49c5980117f25322932b24f484e9eb7c54898a9ab953680` |
| 写保护 | `runtime/interface/run-command.mjs` | `^function settleOutputReference\(` | `^export async function captureCommand` | `2ef1a74bc3c907fa743d905f12e50350a6185a3a16d9c93e2135a138350f27b8` |
| 入口构造 | `tools/cli/stage-runtime.mjs` | `^    const settlement = input` | `^    let captured;` | `32294b2d9b6e97a00705956004faad2c2822df95965a7758c99b8bf3e8d5e863` |

- 切片按 UTF-8 字节算，行号不参与指纹；所以符号搬家而字节不变时指纹不变，本档里写死的 `:143` 这类行号会失效——搬家或回填时必须同批改行号，行号由独立回读核，不指望指纹。
- **机器只判「切片字节变了」**：文档里的说明文字有没有跟着同步，机器判不了，由测试里两条整仓副本负控、审查项与独立回读判。只把指纹重算一遍、正文没改，不算同步，也不许当成「已同步」的证据。
- `EOF` 是「到文件末」的固定写法，不是正则。

## 未标准化边界与旧改入口

- 本模块只覆盖「能不能复用」的判断与它的用例/入口接线。以下对象不在本模块内，各有 owner：候选路径安全与回执发布（`runtime/interface/run-command.mjs`）、命令输入门与任务上下文（`tools/cli/stage-runtime.mjs` 的 verify 段）、存储根（`runtime/evidence/storage-root.mjs`）。
- 尚未迁移到三层的旧模块在 `specs/modules/index.md` 标「未标准化」；要改它们时按 `AGENTS.md#旧功能怎么改` 先查测试、ADR、调用方与边界，由 T005 决定是否迁移。本轮不拿「未标准化」当免检许可证，也不做全仓迁移。
- 覆盖上限：本档不证明 P1 迁移后的三层收益，也不证明其它模块；迁移落地后本档的状态与四个锚必须同批改。
