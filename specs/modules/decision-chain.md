# 决策链承诺来源（decision-chain）模块文档

写给：要把「承诺来源」这条读取边从旧检查器搬进整洁架构的实现者、写测试的人、审查者，以及从 `specs/modules/index.md` 点进来的读者。
读完要能：说清这个模块管什么、不管什么；把四样（业务规则、调用入口、执行步骤、唯一合同）各指到一个当场能打开的符号；按六场景任选一条真实走一遍；知道这次迁到哪一步、还停在哪。

本件只放指针，不复制业务规则正文，也不复制唯一合同的字段；规则与错误码的正文只在代码符号里读。

## 状态、owner 与更新触发

- **状态**：已标准化（2026-12-12 判断边迁移完成）。三层代码、合同与契约测试落 `src/decision-chain/**` 与 `tests/contract/`；生产检查器 `tools/cli/check-decision-log-chain.mjs` 的 `commitmentWarnings` 只把 `checkCommitment` 的语义结果转成既有 warning 码、字段与文字；判断顺序（分段→索引原话与来源等级→语气→原件ref→读取→原话比对）住在 `src/decision-chain/usecases/check-commitment.mjs#checkCommitment`，读取仍经 `resolveOriginalLine` 与端口。旧内联的分段、语气与整段引语判断已删除，`commitmentWarnings` 不再有第二份承诺判断；`answerSourceWarnings` 的源话判断是另一条业务边，见「未标准化边界」。P3 用户原答原样保存在 T005 归档任务根 `quality/evidence/decision-log-refs/talk/08-p3-legacy-choice.json`（跨任务只读；本任务不回写）。六样本原 22 项断言与新增 11 项 usecase/入口顺序断言共 33 项，见任务证据 `quality/evidence/build-code/P5/acceptance/AC-RULES-012/T003/replay.md`。
- **owner**：decision-chain 模块 owner（P5 实施者，持久角色）。
- **删除条件**：本模块被另一处正本取代，或正式迁移被决定放弃并回退到旧判断时，同批删本档、`specs/modules/index.md` 的本行与 `tests/contract/decision-chain-module.test.mjs`；删除前确认没有下游按本档取四样。
- **最近核对**：2026-12-11，P5 正式切换（提交 `feat(P5): switch commitment original read to decision-chain usecase`）。
- **更新触发**（任一发生即同批改本档并重跑「测试」节）：
  1. `DECISION_CHAIN_CONTRACT`、三个判断符号或四个返回状态的输入、返回、错误码变化；
  2. 读取顺序（resolve → 自引／派生 → read → 同步检查 → 切片）或切片语义变化；
  3. 真实入口 `check-decision-log-chain.mjs` 的调用点切换、回退或删除；
  4. 依赖边增删（谁 import 谁）；
  5. 契约测试文件增删或 oracle 改名；
  6. 本模块名或索引路径变化（同批改索引行；本档暂未被 `module-docs-contract` 的机器漂移检查覆盖，见「未标准化边界」）。

## 模块边界

- **一句话**：判断一行「承诺」写得合不合法，并把被引用的原话按行位读出来；不拥有检查器的判定流程、不拥有索引解析、不拥有退出码。
- **住哪**：判断与合同住 `src/decision-chain/domain/commitment-rule.mjs`；端口声明住 `src/decision-chain/ports/original-source-port.mjs`；动作编排住 `src/decision-chain/usecases/check-commitment.mjs#checkCommitment`；读取一行原话的用例住 `src/decision-chain/usecases/resolve-original-line.mjs`；端口实现在旧检查器的 `createSourceReader`（`tools/cli/check-decision-log-chain.mjs:1447`），唯一装配点仍是该 CLI 的 `main()` 与 `commitmentWarnings`。
- **管什么**：状态词（必须／允许／本次不做／待定）、待定的三段、恰一个索引指针、整段引语与索引原话的比对、来源等级、语气既不升也不降（只接受同级）；被引用原件的定位、自引／派生识别、同步读取与按行位切片。`checkCommitment` 拥有固定顺序与提前结束：待定/未声明/多余段在查索引前结束，坏语气在读取前结束，坏引用先于缺读能力报出。
- **不管什么**：索引表解析、九列判定顺序、warning 码、字段文字与退出码、路径安全与授权根——这些留在检查器与它的读源适配器里，本模块不读环境、不发 IO、不格式化输出。
- **拆并判定（按 P4 三边界）**：运行边界是 CLI `--file` 一条真实入口（`resolveOriginalLine` 是用例，不是入口）；验收边界是 `decision-chain-module.test.mjs` 一条独立 oracle；回退边界是删掉模块与一处调用即回到旧判断。三条各自成立，判「拆」，不判「并」；判据原件在 P5 验收证据 `quality/evidence/build-code/P5/acceptance/AC-DEMO-005/decision-chain-split.md`。

## 四样指到代码

### 业务规则 → domain 符号

- `judgeCommitmentSegments`：状态词、待定三段与唯一指针的判断（`src/decision-chain/domain/commitment-rule.mjs:57`）。
- `judgeQuoteMatch`：原话必须是原件整行，允许一个行首列表符或一个反引号片段（同件 `:85`）。
- `judgeTone`：承诺语气与原话语气必须同级，既不升也不降（同件 `:97`）。
- 三个符号零 import、只吃普通数据；判定条件与原因词的正文只在符号里读，本档不复述。

### 调用入口 → 真实入口

- 入口命令（真实入口，不是测试）：

  ```text
  node tools/cli/check-decision-log-chain.mjs --file <决策日志路径>
  ```

- 代码位置（行号随入口改动漂移，以符号为准）：`tools/cli/check-decision-log-chain.mjs:543` 的 `commitmentWarnings` 只做 warning 映射；`:566` 调 `checkCommitment`；`src/decision-chain/usecases/check-commitment.mjs:35` 是判断顺序所在；`:1447` 的 `createSourceReader` 是端口实现；`main()` 在 `:1569` 造读源。
- 不是入口：`resolveOriginalLine`（它是用例）、任何测试文件、任何 Markdown。
- 当前接线状态：读取边与判断边都已切换；`commitmentWarnings` 只保留语义结果到 warning 码/字段/文字的映射，不再内联分段、语气或整段引语判断；`answerSourceWarnings` 仍是独立的源话判断。

### 执行步骤 → 用例

- 用例：`checkCommitment`（`src/decision-chain/usecases/check-commitment.mjs:35`）串起判断；读取一行原话的 `resolveOriginalLine`（`src/decision-chain/usecases/resolve-original-line.mjs:23`）只负责读取。
- 顺序固定：**分段判断**（状态/待定/多余段）→ **索引行与整段引语**（行存在、原话非空且相等）→ **来源等级**（不在四类即拒，作者推断不得当用户承诺）→ **语气**（既不升也不降）→ **原件ref合法性** → **resolve**（端口给绝对路径）→ **自引／派生**（等于决策日志或需求索引即拒）→ **read**（同步取字节）→ **同步检查**（thenable 不 await，直接判错）→ **切片**（按 `#L起-止` 取行）→ **原话比对**。
- 四态名称与各错误码的取值只在 `DECISION_CHAIN_CONTRACT.shape.line` 与 `.exceptions` 读，本档不复述形状；读失败保留真实 `ENOENT` 等码与原文。
- `observed` 的空文本仍须过 `judgeQuoteMatch` 才算原话命中；调用方不能把「读到了空串」当成原话命中。
- 端口校验：`assertOriginalSourcePort`（`src/decision-chain/ports/original-source-port.mjs:12`）只校验同步的 `resolve`／`read` 两个能力，零 IO。

### 唯一合同 → DECISION_CHAIN_CONTRACT

- 正本符号：`DECISION_CHAIN_CONTRACT`（`src/decision-chain/domain/commitment-rule.mjs:22`）；identity、shape、semantics、exceptions 四块由该符号自己声明，本档只放指针，不复制字段与错误码取值。
- 读法：合同在 domain 内导出，CLI 与本档都只引用它；合同变更走最小改动的同批更新，不在文档或调用方各留一份副本。
- 调用方与测试引用同一符号：`tests/contract/decision-chain-module.test.mjs` 逐条断言合同字段、判断正负例、端口负例与四态；生产检查器已从同一合同读（`judgeQuoteMatch`）。

## 依赖与为什么

| 方向 | 对象 | 类型 | 为什么 |
| --- | --- | --- | --- |
| 向内依赖 | `src/decision-chain/domain/commitment-rule.mjs` | 零 import 内层 | 判断必须可单测、不读环境、不发 IO；依据 `specs/backend/architecture.md` 规则一 |
| 端口依赖 | `src/decision-chain/usecases/resolve-original-line.mjs` → `src/decision-chain/ports/original-source-port.mjs` | 内侧声明接口 | 用例只认 `resolve`／`read` 两个能力，不认文件系统；依据规则二 |
| 用例依赖 | `checkCommitment` → domain 三个判断符号 | 判断编排 | 顺序与提前结束只在用例一处，入口不再内联；依据规则三 |
| 用例依赖 | `checkCommitment` → `resolveOriginalLine` | 读取编排 | 语气/ref 判断通过后才读取原话；读取四态仍归读取用例 |
| 用例依赖 | `resolveOriginalLine` → 端口 | 取数边 | 读序列只在用例一处，判断不再自读；依据规则三 |
| 外侧适配器 | `tools/cli/check-decision-log-chain.mjs:1447` `createSourceReader` → 端口 | 外侧实现 | 路径安全、授权根与错误文本留在适配器，不搬进用例；依据规则二、规则四 |
| 入口装配 | 同件 `:543` `commitmentWarnings` | 唯一装配点 | 注入哪个端口只在入口决定一次；语义结果到 warning 的映射也只在此处 |
| 被依赖 | 契约测试、P5 验收证据 | 测试与证据 | 测试不是唯一调用方；生产消费者在正式切换后才成立 |

- 为什么不是「让判断函数自己读文件」：判断一旦拿 IO，就无法用假端口单测，也不能被生产入口共享，违反规则一，正是这次修掉的病（读取边已切换）。
- 为什么不是「另写一份合同给文档」：合同只允许一处正本；副本在审查与漂移检查里过不去。

## 测试

| 面 | 命令 | oracle | 判什么 |
| --- | --- | --- | --- |
| 三层与合同 | `npx --no-install vitest run tests/contract/decision-chain-module.test.mjs` | `ORACLE-DEMO-002` | domain 零 import、端口负例、`resolveOriginalLine` 读取四态、`checkCommitment` 的顺序与提前结束、与真实 CLI 在受控样本上的对照（33 项） |
| 模块文档漂移（既有面） | `node --test tests/contract/module-docs-contract.test.mjs` | `ORACLE-DOC-001/002/003` | 索引行可走通、既有 capture-settlement 文档不漂移；本档只受影响于索引行 |

- 测试文件不是入口；只跑测试不证明生产在用。生产接线的当前事实见「状态、owner 与更新触发」。
- 证据写到任务原件，不写进本档；本档只给命令与判定器名。

## 六场景怎么用

每个场景五件：真实输入、操作、可观察结果、失败反例、观察者。六条各走一遍，不拿其中三条代表六条。

### 场景一：新功能调研（从一句业务问题找到模块）

- **真实输入**：业务问题「一行承诺引用的原话到底读没读到？」。
- **操作**：`grep -n '决策链承诺来源' specs/modules/index.md` → 打开本档「四样指到代码」→ `grep -n 'export function resolveOriginalLine' src/decision-chain/usecases/resolve-original-line.mjs`。
- **可观察结果**：索引命中本模块行；四样各指到当场能打开的符号；读者能说出「模块＝decision-chain、读取符号＝`resolveOriginalLine`、入口＝`--file`」。
- **失败反例**：索引没有该词时，正确结果是回业务词列补词，不是新造模块或用归档卡冒充现行文档。
- **观察者**：未参与实现的独立读者 `p5-doc-reader`。

### 场景二：前期测试（改判断前先找到该跑的测试）

- **真实输入**：要改 `judgeTone` 的比较方向。
- **操作**：跑「测试」节第一条命令；再 `grep -n 'judgeTone' tests/contract/decision-chain-module.test.mjs`。
- **可观察结果**：命令给真实退出码；读者能指出语气正反例与六路用例都在同一文件。
- **失败反例**：只跑 `module-docs-contract` 就以为判了语气——它只判文档锚与索引，不判行为。
- **观察者**：独立测试者 `p5-tester`。

### 场景三：依赖查询（谁在用这个符号）

- **真实输入**：「谁依赖 `resolveOriginalLine`？」
- **操作**：`git grep -n 'resolveOriginalLine' -- src tools tests`。
- **可观察结果**：命中分三类——domain 定义、用例定义（`checkCommitment` 调 `judgeTone`/`judgeCommitmentSegments`）、契约测试调用；生产 CLI 只 import `checkCommitment` 并映射 warning，`answerSourceWarnings` 是另一条源话判断，不复制承诺判断。
- **失败反例**：把演练补丁里的调用当成生产调用，据此说「已经在用」。
- **观察者**：独立审查者 `p5-reviewer`。

### 场景四：使用（在新代码里正确调用）

- **真实输入**：另一处要读一行原话，手上只有本档与仓库。
- **操作**：按「执行步骤」构造 `{port:{resolve,read}, ref, identity}` 调 `resolveOriginalLine`；端口只实现两个同步能力。

  ```text
  node --input-type=module -e "import {resolveOriginalLine} from './src/decision-chain/usecases/resolve-original-line.mjs'; console.log(JSON.stringify(resolveOriginalLine({port:{resolve:()=>'/tmp/a.md',read:()=>'x\ny'},ref:'/tmp/a.md#L2-L2',identity:{}})))"
  ```

- **可观察结果**：输出 `{"status":"observed","text":"y"}`；调用方没有自己读文件，也没复制合同。
- **失败反例**：调用方自己 `readFileSync` 再切片——判断又拿回 IO，端口负例与审查都会指出来。
- **观察者**：下一位模块作者（独立读者）`p5-doc-reader`。

### 场景五：改造（把旧判断搬进本模块，含停点与回退）

- **真实输入**：旧检查器的读取边（`commitmentWarnings` 的 resolve→read→切片 一段）与六样本基线。
- **操作**：先冻结六样本与五类调用点；把分段/语气/整段引语判断迁到 `checkCommitment`，入口只留映射，跑旧→新→旧；回退用 `git checkout -- tools/cli/check-decision-log-chain.mjs`（并删新用例），用 `checker_sha256` 认身份。
- **可观察结果**：48 项演练断言全过（6 样本 × 8 项：退出码、预期退出码、除 `scanned` 外逐字、`input_path`、`input_sha256`、两次旧跑回冻结哈希、新跑≠冻结值、当次签名绑定），回退后 `shasum` 回到切换前的冻结值；若正式迁移仍停，模块状态只能是「迁移中」，不能写成「已标准化」。
- **失败反例**：缺基线、漏一类调用点、回退后哈希不回冻结值——任一命中即停该批，不切下一批。
- **观察者**：独立判者 `p5-judge`。

### 场景六：行为验证（用真实入口验证结果）

- **真实输入**：受控成功样本（S5）与缺源样本（S6），原件在 P5 验收证据 `quality/evidence/build-code/P5/acceptance/AC-DEMO-003/frozen-baseline.json`。
- **操作**：`node tools/cli/check-decision-log-chain.mjs --file /tmp/p5-fixture/specs/p5-fixture/decision-log.md`，移走原件再跑一次 S6。
- **可观察结果**：S5 退出 0 且 `advisory complete: 0 warning(s)`；S6 退出 1 且同时出现 `ANSWER_SOURCE_UNVERIFIABLE` 与 `ANSWER_COMMITMENT_ANCHOR_MISMATCH`；用 `resolveOriginalLine` 读同一 ref 分别得 `observed` 与 `unreadable(ENOENT)`。
- **失败反例**：S6 变绿，说明读取边被绕过或错误被吞——停，回读取边 owner，不把绿当通过。
- **观察者**：独立测试者 `p5-tester`。

## 未标准化边界与旧改入口

- 本模块只覆盖一行承诺的判断与读取边。检查器其余判定（决策链字段、设计包、AC 对账、覆盖对账、失效行）仍在 `tools/cli/check-decision-log-chain.mjs`，各有 owner。
- 其余 6 个未标准化模块不在本次迁移承诺内，逐个列名与 owner：状态读取（`runtime/` status 段，owner 状态模块）、七类公共行为（`runtime/interface/runtime-facade.mjs`，owner runtime/interface）、CLI 入口（`tools/cli/stage-runtime.mjs`，owner tools/cli）、任务读写（`runtime/task/task-handle.mjs`、`task-store.mjs`，owner runtime/task）、命令采集与写保护（`runtime/interface/run-command.mjs`，owner runtime/interface）、存储根（`runtime/evidence/storage-root.mjs`，owner runtime/evidence）。
- 本档的机器漂移检查尚未接入：`module-docs-contract` 的锚断言当前只覆盖 `capture-settlement`。这是已知覆盖上限，owner＝P5 实施者，恢复条件＝下一批把本档锚行加进同一检查器；未接入前本档靠人读复算，不当成已同步。
- 旧改入口：要改本模块或它所在检查器，先按 `AGENTS.md#旧功能怎么改` 查测试、ADR、调用方与边界，再按 P5 停点表判能不能动生产调用点；不拿「迁移中」当免检许可证。
