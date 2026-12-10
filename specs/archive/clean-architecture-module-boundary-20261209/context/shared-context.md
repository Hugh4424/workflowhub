# T002 逐包收敛共享上下文

## 任务与工作树

- 任务：T002 模块边界与共同规则；普通路线；包 A（规则与反例）与包 B（合同与同源）。
- 工作树：`/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-module-boundary-20261209`
- 基线：`2544ac2f9ce3f3eb6a7d097a4ae7619866fef530`
- 选定链：T001「执行验证并保存回执」：公开 `verify --action=execute` → `captureOutputSettlement` → `output-reuse.mjs` 两个谓词。
- 不做：全仓迁移、新增生成链、改七类公共命令/用户配置/task 格式/历史原件。

## 用户已确认的 5 条需求（2026-12-09）

1. **需求 12 五条规则**：业务在内、技术在外、依赖朝里；模块按业务分；纯查询不硬凑；模块间只依赖接口；模块有真实调用方。
2. **需求 21 五要素合同**：身份、形状、语义、异常、状态；调用方和测试直接引用同一份。
3. **报告 A 需求阶段写「活着」的条件**：身份/形状/语义、缺失/零信号/错误分开、调用方和测试同源。
4. **报告 B 意图落到动作**：每条规则写清谁、何时、做什么、拿什么证据。
5. **报告 C 卡要薄**：正文写怎么用，细节放附录，不预留 incomplete。

## 卡面 10 条约束

- K1 规则正文锚 `specs/backend/architecture.md#专业规则与失败边界`；T003 读取锚 `#真实consumer与接缝`，A 加一行指针；合同正本锚 `specs/api/contract.md#专业规则与失败边界`。
- K2 模块入口持五要素合同，真实 caller 与测试同源。
- K3 四反例：拒绝移入适配器、内侧反向依赖、旧调用断链、纯查询豁免误用。
- K4 三方案 A/B/C 取舍与推翻条件。
- K5 同一正本两个隔离变体：缺 null 冲突副本、同值副本+回放标记。
- K6 依赖复验三面各一条/空结论+证据，动态装载标 unknown。
- K7 需求 12 增补三句：只依赖接口、每模块有真实调用方、不一图一样例。
- K8 旧路退出：同源且前后对照过才退旧副本。
- K9 文档三分工：后端规则/接口合同/模块入口。
- K10 宪法逐条读法 F1/F5/F8/F10/F11、F2、F3/F6、F4/F9、Q1-Q3、F7、S1-S3/S6、S4-S5、S7-S8。

## 相关调研事实（必须用，不要只看大纲）

- T001 交接节：`/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-sample-20261209/quality/evidence/t001-sample-comparison.md#样板交接`。
- T001 首条命令：`shasum -a 256 -c .../SHA256SUMS` → 20 OK；内层测试 6/6；公开等价 4/4。
- 代码现状：
  - `tools/cli/stage-runtime.mjs:1179-1211` `captureOutputSettlement`：读文件、判断 ref/调用/字节、catch 拼字符串。
  - `runtime/interface/output-reuse.mjs:18-34`：`isSameInvocation`、`isSameBytes` 两个纯谓词，零 import。
  - `runtime/interface/run-command.mjs:240-270`：`settleOutputReference` 字节不变量；`:330` `OUTPUT_SETTLEMENT_FAILED`。
  - `tests/contract/clean-architecture-sample.node-test.mjs:59-65,96,148-160`：接线/导出/内存负例。
  - `tests/contract/stage-evidence-contract.test.mjs:131-159`：复用/错配/等价。
  - `specs/backend/architecture.md:13`：只有一句窄接口约束。
  - `specs/api/contract.md:13`：只有一句窄接口约束。
- 两份报告：
  - planning-gap L133-155：身份/形状/语义三样缺、契约单一来源、缺失一等状态、每条带数字/测量点/失败信号。
  - delivery-quality L179-189：意图只翻译态度、脚本没人运行。
  - delivery-quality L225-252：卡平均 993 行、199 次 incomplete、正文写怎么用。
- T001 缺件/噪声：第二条命令入口写死已删 worktree；审查文件名带 `-build-code-phase` 后缀且 `authoritative:false`；9 条 readback 实为 10；候选清单文件名摘要是 manifest 而非正文。

## 包 A/B 边界

- **包 A（P1）规则与反例（AC1）**：`architecture.md` 五规则+指针；`tests/contract/clean-architecture-rules.test.mjs` 四反例；依赖边 `quality/tests/dependency-edges.json`；D5 读者读回。
- **包 B（P2）合同与同源（AC2）**：`api/contract.md` 合同判法；`output-reuse.mjs` `classifyCaptureOutput` + `CAPTURE_SETTLEMENT_CONTRACT`；`stage-runtime.mjs` 调用；两个既有测试；合同测试；D6 可执行例子。
- **A→B**：B 读 A 的 C2/C4 判据，只链接不复制。

## 工作方法（必须照做）

- 读 `skills/spec-maker/SKILL.md` 全文，按 11 步走；**第 5 步 spec 增量不写**（主会话写 spec），只写第 7 步 Phase。
- 第 3 步必须调研与发散：本包需求是什么、已有内外部调研、还缺什么、有哪些方案可选（至少三条，含一条被否替代与代价）。
- 第 7 步 Phase 必须具体：改哪个文件/节/函数、改前改后、怎么验（命令、输入、期望、失败信号）、影响范围与回退。不要抽象方案。
- 第 6 步自派同源+异源两路审查，按 `skills/wh-review/SKILL.md#author-review-dispatch` 留原件；两路都过才回主会话。
- 只读设计，不改生产代码；可跑现有测试验证读数。
- 有歧义 `send_message` 给 lead，不直接找用户。
- 回传六项 + Phase 路径 + 两路审查原件。
- Phase 文件路径：A→`phases/P1-规则与反例.md`；B→`phases/P2-合同与同源.md`。
