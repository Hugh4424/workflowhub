# WorkflowHub 后端架构

版本/最后更新：2026-11-16。作用域：本项目当前任务。owner：原架构/运行时owner；consumer：规划、实现与代码审查者。

## 依据与职责

[设计宪法](../../CONSTITUTION.md#框架原则f)及[目录职责](../../AGENTS.md#当前目录职责)。生产代码归runtime已有分区，CLI只作人工/CI入口，不建设阶段状态机。

本件是专业规则读法与最小适用边界，不替代原字段、业务需求、判据或执行记录。

## 专业规则与失败边界

模块之间经窄public接口通信；真实caller先于扩面。普通任务事实经认证task handle保存，历史只读；新机制须已有consumer/owner/替代及删除条件。`runtime/interface/record-lock.mjs`的withLock按共同dir/name互斥，task锁只覆盖单task；原子文件写不冒多文件事务。错误沿原owner明确暴露，不吞成默认成功。

以下五条以捕获输出复用链为唯一已验样板：`src/capture-settlement/domain/reuse-rule.mjs` 是内层纯判断，`src/capture-settlement/usecases/settle-capture-output.mjs` 的 `createSettleCaptureOutput` 是用例，`runtime/interface/run-command.mjs` 的 `createReceiptPublisher`（内部用 `settleOutputReference` 与原子 `publishReceiptFile`）是写实现，`runtime/interface/capture-settlement-receipts.mjs` 的 `createReceiptFilePort` 是读适配器，唯一装配在 `tools/cli/stage-runtime.mjs#captureOutputSettlement`，入口在 `tools/cli/stage-runtime.mjs` 的 verify 处理段。旧路径 `runtime/interface/output-reuse.mjs` 是只 re-export 的兼容桶。其它模块照同形判，不照搬文件名与行号。

### 规则一 领域只做判断

- **核心句**：业务判断只处理普通数据，同一输入同一裁决；不读文件、不调模型、不在判断里拼技术文案。
- **谁在何时做**：实现者在改内层判断或新增同层判断并提交前，把比较写成只吃普通数据的纯函数、由入口调 `classifyCaptureOutput` 取值，证据 `tests/contract/clean-architecture-rules.test.mjs` 的 `ORACLE-RULES-D2①`／`ORACLE-RULES-D2②`，正例 `ORACLE-CAPTURE-LAYER predicates decide from data alone` 在 `tests/contract/clean-architecture-sample.node-test.mjs`。
- **样板行**：`isSameInvocation`（`src/capture-settlement/domain/reuse-rule.mjs`）先按 `timed_out`／`cancelled`／`error` 早退，再逐字段比较；`isSameBytes`（同文件）只比长度与字节；候选选择 `selectCandidateRef`（同文件）只在两个普通值之间取值。三函数零 import，参数是普通对象与 `Uint8Array`。**行号随实现漂移，以符号为准。**
- **什么算违反**：把字段比较或字节比较搬回 `captureOutputSettlement` 的内联代码（`.equals(`、`fields.some(`）；把「拒绝非法输入」搬进读文件的适配器而删掉纯判断；判断函数签名里出现路径、回执或 `readFileSync`。
- **证据落点**：`tests/contract/clean-architecture-rules.test.mjs` 的 `ORACLE-RULES-D2①`（拒绝移入适配器）与 `ORACLE-RULES-D2②`（内层反向依赖）；正例 `ORACLE-CAPTURE-LAYER predicates decide from data alone` 在 `tests/contract/clean-architecture-sample.node-test.mjs`。

### 规则二 内侧声明接口

- **核心句**：内侧只用普通值声明输入、返回与错误，不接句柄、路径或私有字段，不指定实现名。
- **谁在何时做**：内层 owner 在增改 `src/capture-settlement/domain/reuse-rule.mjs` 的导出前，用普通值声明输入、返回与错误并只抛两个具名前缀的 `TypeError`，证据 `ORACLE-CAPTURE-LAYER predicates decide from data alone` 的 15 个断言与 `ORACLE-RULES-D2②` 的「具体写作者」「读环境选实现」两个变体。
- **身份（模块边界）**：`src/capture-settlement/domain/reuse-rule.mjs` 是捕获输出域的内层，只拥有判断，不拥有读回执、取字节与拼 disposition；当前是两个比较谓词 `isSameInvocation`／`isSameBytes`、分类器 `classifyCaptureOutput`、候选选择 `selectCandidateRef` 与五要素合同，同层新增的判断仍归这里。旧路径 `runtime/interface/output-reuse.mjs` 只是 re-export 兼容桶，不是第二份正本。
- **形状（输入／返回／可空／缺键）**：`isSameInvocation(previous, observed)` 收两个普通对象、返回布尔；`isSameBytes(left, right)` 收两个 `Uint8Array`（`Buffer` 是子类）、返回布尔。缺键与 `null` 都按 JSON 值比较，不当作「没有」；额外键忽略。
- **语义（缺失／零信号／错误分开）**：候选缺失由调用方判 `unknown`，内层不抛；`timed_out`／`cancelled`／`error` 是零信号，直接返回 `false`；入参类型不对是错误，抛具名前缀的 `TypeError`（`OUTPUT_REUSE_INVOCATION_INVALID:`、`OUTPUT_REUSE_BYTES_INVALID:`）。
- **异常**：只抛上述两个前缀的 `TypeError`；不返回错误对象，不把非法入参吞成 `false`。
- **样板行**：`isSameInvocation` 内依次是「拒绝非普通对象」、「零信号早退」、「逐字段比较」；`isSameBytes` 内是「拒绝非字节」与「逐字节比较」。符号在 `src/capture-settlement/domain/reuse-rule.mjs`。**行号随实现漂移，以符号为准。**
- **什么算违反**：谓词收路径／回执／句柄；返回 `{ok,error}`；非法入参静默当不等；为省事 import 具体写作者（如 `run-command.mjs`）或读 `process.env` 选实现。
- **证据落点**：正例 `ORACLE-CAPTURE-LAYER predicates decide from data alone` 的 15 个断言在 `tests/contract/clean-architecture-sample.node-test.mjs`；`ORACLE-RULES-D2②` 的「具体写作者」与「读环境选实现」两个变体。

### 规则三 用例串真实动作

- **核心句**：一个用例按「取数 → 判断 → 必要时写回」串起真实动作，并被至少一个真实入口调用；测试不是唯一调用方。
- **谁在何时做**：用例 owner 在改 `createSettleCaptureOutput` 或新增用例并提交前，按「取数 → 判断 → 必要时写回」串真实动作，判断只调 `classifyCaptureOutput`、写回经 `publishReceipt` 交写实现（`settleOutputReference`）的 owner，证据 `ORACLE-RULES-D2③`、`ORACLE-RULES-D2③b` 与 `ORACLE-RULES-D2④` 的纯转发负例。
- **身份（模块边界）**：`createSettleCaptureOutput`（`src/capture-settlement/usecases/settle-capture-output.mjs`）是 `verify --action=execute` 的用例，拥有 ref 推导、取数编排、处置文本与经写端口的一次写回，不拥有业务判断；`tools/cli/stage-runtime.mjs#captureOutputSettlement` 只做唯一装配；写保护归 `createReceiptPublisher`／`settleOutputReference` 的 owner。
- **形状（输入／返回／可空／缺键）**：入参是已验证输入与 `recordDir`，返回 `{ resolveOutputRef }`；`output_ref`／`receipt_ref` 都可缺，两者都缺时 `tools/cli/stage-runtime.mjs` 的 verify 处理段不构造 `captureOutputSettlement`，回执不出现 `output_disposition`；只缺 `receipt_ref` 且 `output_ref` 以 `.output` 结尾时，`src/capture-settlement/usecases/settle-capture-output.mjs` 的 ref 推导按同目录 `.json` 推导回执。**行号随实现漂移，以符号为准。**
- **语义（缺失／零信号／错误分开）**：两者都缺是「没有结算」（缺失，回执无 `output_disposition`）；读到候选但调用不同、字节不同或回执不一致是 `deduplication: unknown (<reason>)`（零信号，不抛）；候选不可读或解析失败也是 `deduplication: unknown (<message>)`（错误，不冒成功）；写保护失败抛 `OUTPUT_SETTLEMENT_FAILED`（异常）。
- **异常**：`OUTPUT_SETTLEMENT_FAILED` 由其 owner 抛出并原样上抛；不得 catch 后返回成功。
- **样板行**：`captureOutputSettlement`（`tools/cli/stage-runtime.mjs`）构造 `createReceiptFilePort` 与 `createSettleCaptureOutput`，把写端口作为 resolver 第二参数交给用例；用例经 ports 取回执与字节、调 `classifyCaptureOutput`（`src/capture-settlement/domain/reuse-rule.mjs`）拿结论，再经 `publisher.publishReceipt` 写回；`runtime/interface/run-command.mjs` 的 `createReceiptPublisher` 是 owner 的写入接缝。**行号随实现漂移，以符号为准。**
- **什么算违反**：模块只有测试在调；把 `read()` 或 `settleOutputReference` 并进内层；只铺内部层而不接真实入口；删掉 `isSameInvocation`／`isSameBytes` 的调用后行为不变（真实调用方消失）。
- **证据落点**：`ORACLE-RULES-D2③`（真实公开入口两跑与输入门副本）、`ORACLE-RULES-D2③b`（隔离副本删谓词调用）、`ORACLE-RULES-D2④` 的纯转发负例。

### 规则四 技术留外侧、入口唯一装配

- **核心句**：入口、I/O、模型、配置与实现选择都在外侧，在真实入口附近一次装配；内侧不 `new`、不读环境挑实现。
- **谁在何时做**：入口 owner 在改 `tools/cli/stage-runtime.mjs` 的 verify 处理段或新增实现选择前，在真实入口一次构造结算并向 `captureCommand` 注入 `resolveOutputRef`，内侧不 import `node:fs`／具体写作者、不读 `process.env`、不 `new`，证据 `ORACLE-RULES-D2②` 的五个变体与 `ORACLE-RULES-D2③` 的输入门隔离副本。
- **样板行**：读 I/O 全在 `runtime/interface/capture-settlement-receipts.mjs` 的 `createReceiptFilePort`（`lstatSync`／`openSync`／`readFileSync`／`realpathSync` 与 `JSON.parse`）；写保护在 `runtime/interface/run-command.mjs` 的 `createReceiptPublisher`／`settleOutputReference`／`publishReceiptFile`；实现选择只在入口 `tools/cli/stage-runtime.mjs#captureOutputSettlement`（构造读适配器与用例，并在 resolver 第二参数交出写端口）。**行号随实现漂移，以符号为准。**
- **什么算违反**：内层 import `node:fs` 或具体写作者；内层读 `process.env` 选实现；内层直接 `new` 一个实现；内层从别的模块 import 具体实现，而不是公开接口或合同。
- **证据落点**：`ORACLE-RULES-D2②` 的五个变体（`node:fs`、具体写作者、`process.env`、`new`、跨模块具体实现）；`ORACLE-RULES-D2③` 的输入门隔离副本。

### 规则五 从内到外、依赖朝里、纯查询豁免

- **核心句**：先规则与纯测，再用例与调用，最后外侧实现与入口；跨模块只依赖公开接口或合同；只读取原事实的纯查询可直接读，不硬拆领域／用例层。
- **谁在何时做**：代码审查者在 review 或 Phase 收口前，按内 → 外核依赖边与纯查询豁免、跨模块只认公开接口，证据 `quality/tests/dependency-edges.json` 的三面结论（`ORACLE-RULES-EDGES`）与 `ORACLE-RULES-D2④`（`readTaskFacts` 正例加两层纯转发负例）。
- **样板行**：内层 `src/capture-settlement/domain/reuse-rule.mjs` 零 import；`src/capture-settlement/usecases/settle-capture-output.mjs` 从 domain import `classifyCaptureOutput` 与 `selectCandidateRef`（合同入口，不是具体实现）；`tools/cli/stage-runtime.mjs` 只 import 用例与读适配器；`runtime/interface/run-command.mjs` 从旧路径 `output-reuse.mjs`（re-export 兼容桶）import `isSameBytes`（公开接口）；`runtime/task/task-store.mjs:47-50` 的 `readTaskFacts` 直接 `readFile` 加 `factLines` 再 `map` 返回原事实，是纯查询豁免正例。
- **什么算违反**：内层反向 import 外层（如 `export … from "../../tools/cli/stage-runtime.mjs"`）；跨模块引用对方具体实现而不是公开接口；给纯查询加两层只转发的领域／用例函数；先铺外层再回头抽内层。
- **证据落点**：`ORACLE-RULES-D2②` 的跨模块具体实现变体；`ORACLE-RULES-D2④`（`readTaskFacts` 正例加两层纯转发负例）；`quality/tests/dependency-edges.json` 的三面结论（`ORACLE-RULES-EDGES`）。

### 依赖复验方法（三面，判据 D1）

按三面各给结论，结论落 `quality/tests/dependency-edges.json`，不建全仓依赖检查器：

- **内侧面**：`src/capture-settlement/domain/reuse-rule.mjs` 零 import，结论「空」；空结论必须带负例——T001 的 `quality/evidence/build-code/P2/T001/node-fs-copy.stdout` 在隔离副本注入 `node:fs` 后 1 fail。
- **外侧面**：`tools/cli/stage-runtime.mjs` 的 `node:fs` 与 `runtime/interface/capture-settlement-receipts.mjs` 的 `node:fs`，至少一条具名边，按 `源:行/符号 → 目标:行/符号 → 允许理由或失败` 写。
- **跨模块面**：`runtime/interface/run-command.mjs` 从 `output-reuse.mjs`（domain 的 re-export 兼容桶）import `isSameBytes`，属公开接口边，写清为什么不是具体实现。
- **动态装载**：三面内查 `await import(`；有则每项写 `unknown`、owner 与下一步，没有则 `unknown: []` 并记搜索命令、日期与结论。文本扫描只作负例，不冒充真实解析。

### 五条规则怎么用

- **只依赖公开接口**：跨模块只引用对方导出的函数或合同，不引用内部实现文件；判一条边先问「对方删掉这个导出，你会不会断」。
- **每个模块有真实调用方**：入口或 owner 至少一处真实调用；只有测试调用时按规则三判违反，不拿测试当消费者。
- **不以一图一样例代表全部**：本节点名的捕获输出链是已验样板，其它模块照规则判，不照搬行号，也不把本链结论推广成全仓结论。
- **按行判的读法**：先按业务问题找到模块，再读该模块命中的规则与样板行，最后跑该规则「证据落点」的命令；答不出哪一行就停，不把「看起来分层」当通过。

### 碰一个模块先判（三行记录）

拿到一个要改的模块、还没写第一行代码时，先按本节判一次，并把三行写下来。

落点：三行写在本次 Phase 卡、spec 的「接口与数据流」段或任务卡里。
照 `specs/code-changes/interface.md` 规则 5 的约定，不另建登记表。

- **第 1 行 按规则判过**：对五条规则逐条给「命中／不适用＋一句理由」，五条都要点名。
  某条的证据今天打不开，就写 `unavailable` 与谁补，不许写成判过。
  「按规则判过」是五条逐条点名的简写，不只规则五——规则五只给依赖方向与纯查询豁免，其余四条才是具体判法。
- **第 2 行 不重构**：写「不整体重构＋只动被触碰模块」。
  本次确要摆正边界，就写清范围、退出条件与谁批。
- **第 3 行 新判断已纯函数化**：写本次新判断抽到哪个 domain 函数。
  没有就写「本次无新判断」并给依据；零 import 证据在实现后补。

三种判错形态，任一出现即判不过：

1. 三行写成「已检查 ✓」三格表或单句「符合」——第 1 行没有逐条理由。
2. 本节与五条规则各写一份完整判法，读者两处各看一半。
3. 三行缺行或只有节标题；强制点只写在事后审查，不在开工读卡的位置。

强制点：三行是本次任务卡的必需输入，开工读卡的人先看它。
缺三行或证据打不开时，审查者当场判不过，不进入下一步。

规则五的证据今天打不开时：写 `unavailable`＋owner＝原架构/运行时 owner；
恢复条件＝补该件，不许当判过。

证据清单（判过要能指到下面任一条，打不开按上句处理）：

- 规则一至四：`ORACLE-RULES-D2①`–`④`，在 `tests/contract/` 的规则测试文件里。
  文件名逐字见规则一、二「证据落点」两行。
- 兼容桶保留：`ORACLE-MOD-002`。
  文件是 `tests/contract/clean-architecture-capture-compat.test.mjs`。
- 内层纯判断：`ORACLE-CAPTURE-LAYER`。
  文件是 `tests/contract/clean-architecture-sample.node-test.mjs`。
- 零 import：`grep -c '^import' src/capture-settlement/domain/reuse-rule.mjs`。
  期望 `0`。
- 规则五：`ORACLE-RULES-EDGES` 点名的 `quality/tests/dependency-edges.json` 今天缺失，
  按上句写 `unavailable` 与 owner，不许拿正文标签当已判。

维护性三问的第一问（见「维护性三问：这一次的答案」）只据仓内证据；
外部对照记 `unavailable`，写 owner 与恢复条件，不得写成已论证。

## 真实consumer与接缝

`runtime/interface/runtime-facade.mjs` → `createRuntimeFacade/invokeRuntimeCommand`；`runtime/task/task-handle.mjs` → `openTask`；真正调用路径是`tools/cli/stage-runtime.mjs`到既有stageRuntimeCliMain及其delegates，不在本文增加入口。

用户配置路径的唯一owner是`runtime/evidence/storage-root.mjs`的`workflowHubConfigPath`；`tools/cli/stage-runtime.mjs`、`runtime/distribution/config-bootstrap.mjs`、`runtime/distribution/precheck.mjs`与`tools/cli/onboard-release.mjs`显式传入该路径，不各自复制XDG/HOME规则，可搬运的`skills/wh-review/scripts/third-review-host-config.mjs`保留自有HOME默认；职责、consumer与删除条件登记在[目录职责](../../docs/architecture/move-map.json)，本件不复制。

模块选型与旧调用核对先读 [#专业规则与失败边界](#专业规则与失败边界)；规则正文、四反例判据与依赖三面只在那里写，本节点只列真实 consumer 与接缝。

## 反例与核对

反例：复制接口/质量字段表并以本文存在宣称真实任务通过，或失败改成默认成功。独立reader从项目AGENTS到本入口、正文和具名原源，选一正常及无效输入核唯一owner/错误方向；执行结果只写任务原件，不写本文为pass。

## 维护性三问：这一次的答案

### 一、这套架构是不是更好维护？

是，但只在三件事上。

- 能单测：内层判断零 import，同一输入同一裁决。
  证据是 `grep -c '^import' src/capture-settlement/domain/reuse-rule.mjs` 为 `0`；
  `ORACLE-CAPTURE-LAYER predicates decide from data alone` 的 15 个断言可直接跑。
- 依赖边能逐条指着说：规则五给出内层、用例、入口三段真实边；
  `ORACLE-RULES-D2②` 的五个变体与 `ORACLE-MOD-002` 盯住跨模块与旧路径。
- 旧入口靠兼容桶不必改：`runtime/interface/output-reuse.mjs` 仍导出四个原符号；
  `ORACLE-MOD-002` 断言它不是第二份合同。

不在三件事上：

- 没有全仓自动门：五条规则是审查问句，机器只判字段在场。
- 没有样板模块的层仍靠人读：本节点名的捕获输出链是唯一已验样板。
- 依赖三面原件当前缺失：`quality/tests/dependency-edges.json` 不存在；
  `ORACLE-RULES-EDGES` 只是正文标签，可跑的结论件不存在；缺口与 owner 见「缺口与维护」。

以上只据仓内证据。外部对照（Clean Architecture 的依赖规则、ArchUnit 一类架构测试）
记 `unavailable`：三次抓取均被宿主策略拒绝；owner＝本单元运行环境；
恢复条件＝允许抓取或换可读来源。

### 二、AGENTS.md 的架构节怎么改？

只加一行指针，不复制：指向「碰一个模块先判（三行记录）」与本节，不写三行字段名，也不写判法。

### 三、老代码靠什么留住？

| 老代码 | 怎么算保住 | 命令 | 期望 | 失败例 | 谁保 |
| --- | --- | --- | --- | --- | --- |
| 兼容桶 `runtime/interface/output-reuse.mjs` | 四个原符号仍从旧路径导出，旧路径无第二份合同 | `node --test tests/contract/clean-architecture-capture-compat.test.mjs` | `pass 5 / fail 0` | 任一导出丢失，或旧路径出现第二份合同 | 捕获输出域 owner |
| 历史兼容区 `core/`、`scripts/` | 保持原位，不迁不删，登记在 `docs/architecture/move-map.json` | `test -d core`；`test -d scripts` | 各退出 `0` | 任一目录被移走或删掉 | 原架构/运行时 owner |
| 6 个未标准化模块（状态读取、七类公共行为、CLI 入口、任务读写、命令采集与写保护、存储根） | 索引仍记这 6 行，碰到时按三态处置：迁三层或记具名例外 | `grep -c '未标准化：' specs/modules/index.md` | `6`（本轮快照；迁移后按索引实况） | 索引缺行，或把归档示范卡当现行 | 模块文档 owner（`specs/modules/index.md` 写主） |

第三行也可按行首数：`grep -c '^| .*未标准化' specs/modules/index.md`，同样应为 `6`。
不要用 `grep -c '未标准化'`：正文另有 3 处会把它算进去。

## 缺口与维护

未读具体任务的权限、环境、并发和服务效果保持unknown，由对应任务/专业owner补真实原件；仅暂停依赖缺规则的判断，安全工作继续。修改本件先核适用原源/consumer，不从当前偶然实现推应然标准；原源变化同步必要导航，不清洗历史。

依赖三面原件缺失：`quality/tests/dependency-edges.json` 不存在（`ls` 退出 1）。
`ORACLE-RULES-EDGES` 只是正文里的标签，没有可跑的结论件。
owner＝原架构/运行时 owner。
恢复条件＝补该件，或把规则五的证据改指既有 `ORACLE-RULES-D2①`–`④`。
本件只登记，不补。
