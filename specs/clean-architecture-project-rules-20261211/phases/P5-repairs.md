# 阶段 P5 — 修通旧入口，逐项核对覆盖，接回承诺判断

## 为什么现在做，依据是什么？

接手者从当前合同复制命令会进入已删除的工作树，从真实旧日志跑测试又会读取归档前路径。关闭者需要知道哪些旧声明可以复算、哪条真正改过的关系遗漏，以及命令行现在是否调用规则的唯一实现。修路与历史更正一组，承诺判断迁移另组，后者可单独撤回。需求 12 是唯一新增 FR/AC。两组各交自己的目标行为和反例。

本轮旧改九列影响清单与查找读数见 `quality/evidence/build-code/P5/legacy-impact.md`，用户原答时间早于清单，缺当时 ref+sha256 绑定。

## 本 Phase 服务哪些需求与意图？

用户原答「所有发现的缺口都在本任务修」「顺手把 decision-chain 重构掉」「只更正失效指针，不删旧件（推荐）」「不改原件，另留更正件（推荐）」「保持普通」。见本任务 `quality/evidence/decision-log-refs/talk/2026-12-11-002-02-scope-and-gaps.json` 的 selected/custom 与 `2026-12-11-003-03-archive-and-tier.json` 的 selected。需求 16 见 `specs/archive/clean-architecture-quality-plan-20261208/prd.md` 的需求 16 行，归档同任务 `tasks/T006-项目规则与领域知识.md` 四组验收和附录三是独立判据。需求10长期测试资产归 T010，需求21模块合同归 T002，P5引用并验证相应的接入。风险未解的历史证据保留原结论与原写主。

## 这一 Phase 交出什么？

接齐前四包的实际交付后才实施。首先在认证工作树根跑 `npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`（锁文件 `package-lock.json` 指定 Vitest 2.1.9）。此机可用等价入口 `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs run tests/contract/decision-chain-module.test.mjs`。先读 `tests/contract/decision-chain-module.test.mjs#IN_REPO_SAMPLES`，首改其中原指向 `specs/clean-architecture-legacy-change-20261211/decision-log.md` 的路径，使用 `specs/archive/clean-architecture-legacy-change-20261211/decision-log.md`。原用例出现 ENOENT，修后保留每个原断言，22/22 才冻结。首改属 T002，T001 可从同一批更正输入独立开始，编号不代表两项间依赖。依赖缺失或归档样本身份不符由原写主接回；只看到工具装不上不是目标红。

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse --show-toplevel` | 0 | `quality/evidence/build-code/P5/baseline-0.txt` | 机器 | P5 实施者 |
| `git rev-parse HEAD` | 0 | `quality/evidence/build-code/P5/baseline-1.txt` | 机器 | P5 实施者 |
| `node /Users/Hugh/Hugh/Project/workflowhub/node_modules/vitest/vitest.mjs --version` | 0 | `quality/evidence/build-code/P5/preflight-1.txt` | 机器 | 环境 owner |

公开步骤 `node tools/cli/check-stage-steps.mjs --stage=build-code --step=3 --card` 的任务根、材料根、commit 参数和原输出见 `quality/evidence/build-code/P5/preflight-0.txt`。设计时真实返回 implement-change、run-phase 的 step-implement-change，exit 1，实施输入尚缺；投影能读不证明实施就绪。

## 这一 Phase 给谁用，什么时候用？

p5-close-reader｜前四包交件、旧入口迁移完成后｜拿一次非零回执与原卡的入口问题｜从词到合同、公开命令、旧行为和原归属说明逐步重放｜只认该次字节和验证过的行为。

## 开始前读什么？

| 供件者 | 期限与要读的真实对象 | 缺件的影响与恢复 |
| --- | --- | --- |
| P1 知识入口写主 | 开工前看 `phases/P1-knowledge.md` 下游段和实际 `GLOSSARY.md#quality-facts-and-originals`、词表 Rules、AGENTS 第四节、模块索引当前行 | 缺锚/错义退 P1；P5 接其余旧断点及最终清理 |
| P2 导航写主 | 开工前读 `quality/evidence/build-code/P2/acceptance/` 下的真实正反路径、错链、实改遗漏、读过的质量回执及当前 move-map 源条目；由该包验收索引找到文件 | 交件字节/范围不足只停止复用，原写主补同版；P5 独立核遗漏 |
| P3 顺序写主 | 开工前沿 `phases/P3-research-order.md` 取得 P3 实际路由字节及四档回放。small 的第3步出口确认当稿、第4步入口才首次拆包，之前无需包身份 | 旧 A3 若仍强制拆包早于研究，P3 更正目标断言并交当次结果，P5 不回推旧时序 |
| P4 精简试验写主 | 开工前读 `quality/evidence/build-code/P4/trial/preregister.md` 和 `trial/scorecard.md`，绑定实际采用的 skill 字节、失败、篇幅与采用两个结论 | 只接盲评过的 N0 两入口、替代映射和共用底板。v1 调整后的 N1 不继承 N0 分数；未测或污染保旧。冻结与最终字节不符退 P4，只复验受影响支路 |

## 每个文件由谁改，先做什么？

本包待并入索引的完整行和摘要原件是 `quality/evidence/build-code/P5/index-row.md`。P5 写 `tests/contract/decision-chain-module.test.mjs#IN_REPO_SAMPLES`、`tests/contract/status-derivation.test.mjs`、`src/decision-chain/usecases/check-commitment.mjs#checkCommitment`、`tools/cli/check-decision-log-chain.mjs#commitmentWarnings`；共享路径以前四包最终字节为起点，写主如下。P5 是实施写主。合同文档只改死例子。词表、AGENTS 与模块索引在 P1 交当前字节后串行，P5 不重写第四节。AGENTS 核心表只纠正 decision-chain 的实际 caller。move-map 待 P2 交当前内容后只登记实际用例与来源关系。`runtime/task/task-handle.mjs` import/委托给 `runtime/interface/run-command.mjs`，被调方条目列消费者 task-handle，反向登记无效。P3 修现行接线，P4 冻结实测底板，P5 复验最终工作流和 small 步骤；发现共享文件差异先交前写主。旧业务读取/调用、归档与外置旧任务均只读。

## 每张任务卡怎么写？

### T001 — 历史四类差异能由接手者复算

在本任务 acceptance 下分别写 corrections/command.md、sha.md、phase-id.md、archive-status.md。T001 对照 t001-sample-comparison L4/140 的失效 cwd、同义三次命令和真实回执。T005 P4 AC-MODULE-001/use.json 的 inputs 实有7：五仓内两同三异，两外置均同；逐项核当前归档路径、原 blob、可达历史与未知。23 个 review JSON 有 20 份含 40 个 null，三份请求无此字段；六轮 build-code、六条 facts 的原归属与推断分别列。T003 spec L16 与25条判词，T005日志 L76–89 与 P5 卡 L76/78/438 的相反供件和当前字节逐项列。每件给原读数、原因、同义命令或现字节、exit、可证范围、原件前后 sha。只撤当前更正的解释，不改旧字节。

#### 七个已确认缺口由谁修

按 talk/02 的真实选择和本任务决策日志「最初的七项范围记录」需求 3、4，七项全部承接。以下任务编号指本阶段。

| 已确认缺口 | 当期执行者 | 接手者核什么 |
| --- | --- | --- |
| 1 合同最小例子进入已删目录 | T002 接口文档写主 | 当前树照文执行 D6，三种输出和真实非零回执各有原件。 |
| 2 质量词条无锚 | P1 首写，P2 留正反轨迹，T002 接最终字节 | 同路径缺锚、同名错义均红，恢复到原词。 |
| 3 消费者边缺失 | P2 登记，T002 验方向 | task-handle 调用 run-command，被调方列出真实消费者，反向登记拒。 |
| 4 T005 测试用归档前路径 | T002 测试写主 | 同一旧样本 ENOENT，恢复真实路径后原套 22/22。 |
| 5 T001 交接命令失效 | T001 更正写主与历史交接作者 | 另存 command.md，复跑三情形并保旧件散列。 |
| 6 T002 合同验收未闭环 | T002 任务实施者安排原下游，T002 合同 owner 接收，独立判者复核 | 见下文「捕获合同欠账」四段，三组机器检查与真实下游入口核对缺一即保留当前 incomplete。 |
| 7 T003/T005 归档状态过期 | T001 更正写主与两任务原作者 | archive-status.md 逐一引用相反状态、原判词、当前可证面，不回写历史。 |

另一次 talk/04 要求逐条检查两份交接的十条旧账并修实际需要项。对照 `quality/evidence/research/2026-12-11-old-debts-audit.md` 总表原序，额外列出的第 5 行是回归基线比较。实施验收逐行记当期判读；与七项交叠时只做一次。

| 审计行及原对象 | 处置、责任人与复核点 |
| --- | --- |
| 1 T005 普通档缺 small 首写门票 | T005 首写 owner 比对档位与实际门的适用条件，普通档不补票；将来真实 small 任务产生自己的票。 |
| 2 T005 P4 七个输入散列 | T001 按 sha.md 对 5 个仓内、2 个外置逐项列差。未找到历史 blob 的行保留 unknown。 |
| 3 T005 审查归属 | T001 按 phase-id.md 分辨 20 个报告、3 个请求；40 处 null、六条 build-code facts 的 review_origin 与各份原件核对。审查发起者持未来真实重发权。 |
| 4 A2/A3 | P3 在自己改流程时修或随旧步退役，P5/T002 用最终字节复验，P4 冻结规则见下。 |
| 5 T005 的 18 个既有红 | T003 判断迁移前后以原五文件相同测试名、断言和输入比对；新增/变质失败回迁移写主。历史同一失败留各测试 owner，计入基线而不凑十个新件。 |
| 6 T003 旧异源 unavailable | T001 从真实 provider status/outcome/error 按轮注明可证上限。旧轮缺失留审查发起者，重发另记本次日期。 |
| 7 状态整文件 218 项中的 P1 夹具红 | T002 修具名 phase 行，完整套复跑并保守卫拒绝缺行。 |
| 8 T001 交接命令 | 与七项第 5 同一原件，T001 复用 command.md。 |
| 9 T003 card-04/10 历史 e2e 红 | 逐文件同版核失败身份与守卫引入日期。原 e2e owner 接旧断言，任何由当次修改新引入的失败退本包写主。 |
| 10 T003 示范仅在隔离树 | runtime/task owner 核归档补丁与公开 status 结果，保留示范的隔离上限。 |
| 11 T003 状态卡登记 | 模块登记 owner 从模块索引、词表查归档卡身份，主树无该代码时不为其虚构现行 move-map 边。 |

ORACLE-P5-CORRECTIONS 的独立判者 `p5-history-reader` 将四份更正与原件逐份对读：command 的同义命令能复现三种结果；sha 的七行各有原摘要、当前摘要和历史是否可得；phase-id 的报告/请求和 null 按来源单列；archive-status 把每一条旧声明与有日期的判词和未知面一一对应。另在更正件副本把一个未恢复摘要写成「已匹配」、把一份无 phase 的报告认作 P4，即使归档原件哈希全部不变也必须拒绝并写明哪一行。恢复更正件后按同一输入再判。四件逐份结论、坏行、恢复读数及判者签在本卡 T001 的 `replay.md`。归档原件的散列核对只验证原件身份。

- **任务编号**：T001
- **来源 / FR / AC**：R-012；R-12.03 → FR-RULES-012 / AC-RULES-012；历史四类差异能由接手者复算。
- **输入**：`specs/api/contract.md` 与旧 T001/T003/T005 原件
- **文件 / 符号**：位置与符号 `specs/api/contract.md` 与旧 T001/T003/T005 原件
- **动作**：按本节先后执行并独立保留该项原始失败。
- **使用场景**：历史审计读者｜收到四份更正后｜`quality/evidence/build-code/P4/acceptance/AC-MODULE-001/use.json`（T005 根）｜找出三项差异及未找回项｜不补历史授权
- **输出 / 失败**：把不存在 blob 填成通过或将 null 当 P4 正本应拒。
- **边界 / 禁止改动**：归档与旧任务库只读；独立恢复只撤本组改动。
- **依赖**：none
- **测试层级 / 技能**：后端行为与真实路径回放，skills/backend-testing/SKILL.md；无 UI 或新外部服务。
- **场景 / 夹具或服务**：把不存在 blob 填成通过或将 null 当 P4 正本应拒。
- **RED/GREEN 门禁命令**：`sh -c 'shasum -a 256 -c "$ORIGINALS"'`。ORIGINALS 是 T001 阅读历史原件时在本任务独占目录生成的原件清单；输入用绝对源路径。把其中一项摘要在副本改一位应非零，恢复后0；更正解释另由历史读者逐项复走。
- **预期退出码**：RED nonzero（下述独立比对断言拒绝坏输入）；GREEN 0（同断言对真实输入）。原件内容另由独立读者逐项核。
- **RED 目标失败**：ORACLE-P5-CORRECTIONS 断言失败：把不存在 blob 填成通过或将 null 当 P4 正本应拒。
- **GREEN 判定器**：ORACLE-P5-CORRECTIONS；断言位置=人读协议，p5-history-reader 根据本节按原件逐个重算，篡改一个散列必须点中对应项。
- **证据**：`quality/evidence/build-code/P5/acceptance/AC-RULES-012/T001/replay.md`，原命令输出由当期 quality/tests/ 持有。
- **覆盖上限**：历史当时的独立质量不足由原作者保留。
- **停止 / 恢复**：缺件退上述原供件者；同版补齐后仅重放此项。
- **完成**：前置：真实命令、输入身份和原输出。在此基础上：源与签名完整；不能复原的事实标未知。

### T002 — 活入口、夹具和条件接线能按原断言复跑

按首改段恢复六样本全套，禁止删例。修改合同「最小可复制例子」，用已认证 task-path、运行者自己生成的 input、当前工作树相对命令核 normal/reused/unknown-mismatch；保留旧输出字节。单独经 card05-runtime-target-behavior 中 public verify preserves real nonzero receipt 验子命令 exit 7、owned target failure 和同次阶段证据。按 P2 真实 F/R 验 P1 已写质量事实与原件，隔离移除锚、迁到同名错义，再恢复后重走。核真实有向 move-map 边，遗留才串行修。状态测试在 publishes exactly the newly saved actual review 设置具名 P1 build-code 行；如保留旧无 Phase 行，JSONL 按行与 phase_progress.phase_id 选取，保留旧 evidence、另一行与新原件绑定；缺 P1 仍拒 REVIEW_PHASE_ROW_MISSING。跑整文件。P3 在更新根方法、small 步骤与接线测试时一并处理 A2 四处、A3 的 observable_result（补到现行拆包步或记录旧步已退役）。P5/T002 收 P4 冻结件后负责最终复验。若最后一写触及根方法、small 步骤或本次实际加载的依赖，先标出改动的路径、前后 SHA 及受影响的 F/N0 组合，P5 接写最后一笔，先读 P3/P4 交回的当前字节；P5 用 P3 的同一题面、四档实参、A→B 快照和原读/写/派探针重放写前及写后，复核合法前置草案与 small 第 3 步出口、第 4 步首次拆包，运行 `node --test tests/contract/task-breakdown-wiring.test.mjs`。P4 保存原分和版本，受影响的新字节要按原登记重测才有采用结论；否则记未测、保旧，未变且输入相同的支路可引用原结果。P5 在 T002/replay.md 交差异与目标输出，保留失败原件。

#### 捕获合同欠账由当前任务闭环

原 T002 `specs/archive/clean-architecture-module-boundary-20261209/spec.md` L199–216 的验证、通过、失败、证据四段，同任务 `phases/P2-合同与同源.md` L374–411 和旧任务根 `quality/tests/p2-contract-acceptance.md` L159–165、181–183 是本项判据。原独立判词的 D3、D4、D6 机器面已过，缺的是 `t003-module-selector` 亲自根据 D6 写入口核对。T003 的 AC-E-004 判词 L9–12 仅证明隔离任务根的四字段可回读；保留其原判与边界。P5/T002 在本次实施安排以下四段，当期材料存 `quality/evidence/build-code/P5/acceptance/AC-RULES-012/T002/contract-002/`。

1. **D3 同源。** 独立测试者跑 `node --test tests/contract/clean-architecture-contract.test.mjs tests/contract/clean-architecture-sample.node-test.mjs`，从真实 CLI 经 settle-capture-output 用例到 reuse-rule，再由测试确认同一个 `CAPTURE_SETTLEMENT_CONTRACT`。隔离删合同导出、删真实导入各须具名非零；缺 state、replay=true、换 subject、删 bytesMismatch 四种冲突副本均须在加载时拒绝。旧输出复用路径的兼容再导出不能充当第二合同。
2. **D4 分类行为。** 从同套原用例读 P1–P5 的同调用/同引用/同字节及无关键等五种 reused，N1–N5 分别破坏键、candidateRef、observedInvocation、priorReceipt、字节类型须各报 `OUTPUT_SETTLEMENT_CONTRACT_INVALID`。单换 ref、调用、字节，分别核 `candidate receipt/ref mismatch`、`different invocation outcome`、`bytes differ`。改合同理由的副本须改变结果，恢复再绿。
3. **D6 公开入口。** 在本次认证输入跑 `npx --no-install vitest run tests/contract/stage-evidence-contract.test.mjs --api=false -t ORACLE-CAPTURE-CONTRACT-PUBLIC`，并照修后的例子亲跑 verify。三次各核 exit_code、output_ref、receipt_ref、output_disposition。正常退出 0，新输出/新回执、无 disposition；复用同输出、新回执、`reused: … (same bytes)`；错配新输出/新回执、`deduplication: unknown (candidate receipt/ref mismatch)` 并保旧字节。调用变化与候选不可读分别查 unknown 和独立新输出。保 argv、cwd、同版提交/差异、输入与各次原回执。上文 exit 7 单测另证非零传播。
4. **真正的下游入口核对。** 由本次承担 `t003-module-selector` 的下游执行者亲自取 D3 同源证明、D6 三次原输出和合同 identity.caller，在自己的入口选择记录中指出实际 caller、所选模块和三情形四字段，附逐份原 ref、SHA、读时及选择理由。独立判者同 T002 合同 owner 核未换字节、合同五要素、错误样本、入口选择和原四字段后，在 `contract-002/verdict.md` 记本次补验时点与 pass/fail/incomplete。隔离调换复用/错配两份真实回执，接手者应拒并点名错项，恢复后同入口复读。缺读者原答、无实际入口选择、只有旧 AC-E-004 或只有轻量例子三绿，一律保留本次 incomplete；字段/选择错误判 fail 并交责任人修复。旧 T002 判词及历史 incomplete 留在发生时点。本次能关闭的是该具名欠账，不能据此判断其他 T002/T003 验收或全仓质量。

- **任务编号**：T002
- **来源 / FR / AC**：R-012；R-12.01、R-12.02、R-12.04 → FR-RULES-012 / AC-RULES-012；活入口、夹具和条件接线能按原断言复跑。
- **输入**：`tests/contract/decision-chain-module.test.mjs#IN_REPO_SAMPLES`、`specs/api/contract.md`、`tests/contract/status-derivation.test.mjs`
- **文件 / 符号**：位置与符号 `tests/contract/decision-chain-module.test.mjs#IN_REPO_SAMPLES`、`specs/api/contract.md`、`tests/contract/status-derivation.test.mjs`
- **动作**：按本节先后执行并独立保留该项原始失败。
- **使用场景**：接口读者｜正式交件后｜`specs/api/contract.md` 与归档日志｜按原入口得到回执与拒绝｜不删失败测试
- **输出 / 失败**：合同例子错 cwd、缺 P1 行、倒置消费者关系均须定位。
- **边界 / 禁止改动**：归档与旧任务库只读；独立恢复只撤本组改动。
- **依赖**：none
- **测试层级 / 技能**：后端行为与真实路径回放，skills/backend-testing/SKILL.md；无 UI 或新外部服务。
- **场景 / 夹具或服务**：合同例子错 cwd、缺 P1 行、倒置消费者关系均须定位。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`。同一输入比较。
- **预期退出码**：目标行为 RED nonzero；GREEN 0。
- **RED 目标失败**：ORACLE-DEMO-002 断言失败：断言：读取四个归档样本时旧路径 ENOENT。合同死 cwd/缺 P1 行/登记反向分别由同段各自的合同命令、状态套件及有向边核对独立触发。
- **GREEN 判定器**：ORACLE-DEMO-002；断言位置=tests/contract/decision-chain-module.test.mjs 六样本断言；其余三个入口必须分别复跑上述行为并保各自失败。
- **证据**：`quality/evidence/build-code/P5/acceptance/AC-RULES-012/T002/replay.md`，原命令输出由当期 quality/tests/ 持有。
- **覆盖上限**：只证该实际路径；P2 上游若未真实交件不算绿。
- **停止 / 恢复**：缺件退上述原供件者；同版补齐后仅重放此项。
- **完成**：前置：真实命令、输入身份和原输出。在此基础上：完整套件 22/22；状态 218/218 与接线 8/8 分别取实际完整输出，新增条数另列，不得缩水。

### T003 — 命令行把旧判断接回既有内层

先冻 T002 修好路径后的四个仓内日志及两个受控样本、原断言和多错输入。新增同模块 usecases/check-commitment.mjs#checkCommitment 依次调用 judgeCommitmentSegments → 索引/整段引语与来源等级 → judgeTone → 引用行位合法性 → resolveOriginalLine → judgeQuoteMatch；复用 read_source 端口与 identity，格式由 CLI 保留。待定/状态/多余段提前结束；坏语气在读取前结束；坏引用+缺端口仍先报原件ref与行位。实际对比命令行 exit、stdout/stderr 与警告（scanned 的 checker_sha256 核当前检查器）；进程内比警告 code/field/message/order、用成对样本分离其他消费者，比较 resolve/read 调用轨迹；用例核 observed/unreadable/self_reference/derived 四态。分别隔离篡改分段、语气函数，真实 CLI 必须各自失败。保住 run-checks 劝告、decisionOriginal 收工回执、runner-release 静态装配。模块卡“四样指到代码”、索引及 AGENTS 核心调用声明同批；domain contract 四个顶层块已表达五要素，无新增字段。之后在隔离副本只撤迁移，重走原输入及原输出，再恢复迁移重验，保 T002 修路。

#### 迁移后模块卡的漂移反例

P2 在迁移前验证「定义→卡→业务词」和当前消费者。P5/T003 在迁移后冻结 `specs/modules/decision-chain.md`、实际 CLI、用例、纯函数、合同、测试及运行回执的同版 SHA。独立模块读者从「承诺语气能否升降」沿卡的调用入口找到生产 `commitmentWarnings` 的实际调用表达式，经 `checkCommitment` 到 `judgeTone`，从合同段读到 `DECISION_CHAIN_CONTRACT`；跑 `npx --no-install vitest run tests/contract/decision-chain-module.test.mjs -t 'domain judgment names the same tone/state defects'` 并用同一输入跑卡内公开 CLI。

在隔离副本只改卡的指针：①换成一个可打开且同名的私有/测试调用（无现成同名对照时在隔离夹具加同名委托但不接真实 CLI），②独立恢复后把合同目标换成可打开的 `CAPTURE_SETTLEMENT_CONTRACT`。每次用相同问题、入口、样本和命令，独立读者逐跳核作用域、调用表达式与合同身份。即使测试 exit 0，读者也须在第一处错误判 stale 并写出预期/实得；只看行号、链接或用另一个 grep 命中应失败。分别恢复原卡后从同一入口重走，得到正确调用与合同才接受。坏卡/恢复卡、真实调用、命令原输出与人判分别留 T003/replay.md。自动指纹扩面仍归原 owner。

- **任务编号**：T003
- **来源 / FR / AC**：R-012；R-12.07、R-12.08、R-12.09 → FR-RULES-012 / AC-RULES-012；命令行把旧判断接回既有内层。
- **输入**：`tools/cli/check-decision-log-chain.mjs#commitmentWarnings`，`src/decision-chain/domain/commitment-rule.mjs` 与 `src/decision-chain/usecases/resolve-original-line.mjs`
- **文件 / 符号**：位置与符号 `tools/cli/check-decision-log-chain.mjs#commitmentWarnings`，`src/decision-chain/domain/commitment-rule.mjs` 与 `src/decision-chain/usecases/resolve-original-line.mjs`
- **动作**：按本节先后执行并独立保留该项原始失败。
- **使用场景**：旧链调用方｜迁移后｜`specs/archive/clean-architecture-legacy-change-20261211/decision-log.md` 及其索引｜相同字段、文字及退出｜不靠只跑纯函数判接线
- **输出 / 失败**：坏引用与缺读能力双错首报不同，或域判断破坏后入口无变化，均红。
- **边界 / 禁止改动**：归档与旧任务库只读；独立恢复只撤本组改动。
- **依赖**：T002
- **测试层级 / 技能**：后端行为与真实路径回放，skills/backend-testing/SKILL.md；无 UI 或新外部服务。
- **场景 / 夹具或服务**：坏引用与缺读能力双错首报不同，或域判断破坏后入口无变化，均红。
- **RED/GREEN 门禁命令**：`npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`。同一输入比较。
- **预期退出码**：目标行为 RED nonzero；GREEN 0。
- **RED 目标失败**：ORACLE-DEMO-002 断言失败：坏引用与缺读能力双错首报不同，或域判断破坏后入口无变化，均红。
- **GREEN 判定器**：ORACLE-DEMO-002；断言位置=tests/contract/decision-chain-module.test.mjs 六样本；加真实入口接线反例与上述逐字段旧→新→旧原件。
- **证据**：`quality/evidence/build-code/P5/acceptance/AC-RULES-012/T003/replay.md`，原命令输出由当期 quality/tests/ 持有。
- **覆盖上限**：不可把源码自身 sha 变化当业务变化；指纹自动化按 DR07 留原 owner。
- **停止 / 恢复**：缺件退上述原供件者；同版补齐后仅重放此项。
- **完成**：前置：真实命令、输入身份和原输出。在此基础上：真实入口、两个破坏样本与恢复均与冻结的业务字段相配。

### T004 — 独立反查原始要求并处置词表

从独立分母各条原句、需求10/21与用户增补出发，逐项归为主承接、前置或具名排除；反向逐56子项列源、FR/AC、实现位置、应见行为、验证和未覆盖。四组16项逐行关联。311=251入表+59表外+1双面；251主承接221/排除25/前置5，42直接子项+14派生=56。12的九项单列自修。独立从各包实施基线→交付字节（含未跟踪）、已选模块及真实调用图求应交与实交差，隔离遗漏一条实改符号关系须指前写主与回归影响。删除 INT-S14-007 时仍56，合法错配 R-11.02 时仍251/56，均须识别。PRD10 归T010、21归T002，保本包的相应前置，不冒主承接。按 P1 Rules 与当前真实消费者逐词执行删、并、废弃；无正当候选的类型记录具体候选、语义、实搜读者与 no-change 原因。每个改动记录前/后、替代词与旧锚、实际 diff、时间、owner 和回放；保有活引用时保兼容指针。清理后跑 `node tools/cli/verify-structure.mjs` 留 stdout/exit，独立复读原入口；模块用法若放错层迁至现有模块卡并修引用，仍有历史读者则注明废弃和替代，删除要有 owner 与无用途的依据。共享清理原件质量根 P5/glossary-cleanup.md 在发生时写，P1两个 AC 只追加后续时点的关联。回退逐词恢复原字节和引用，P1 本期原判与旧证据保留。

- **任务编号**：T004
- **来源 / FR / AC**：R-012；R-12.05、R-12.06（词表关联见下游段） → FR-RULES-012 / AC-RULES-012；独立反查原始要求并处置词表。
- **输入**：`specs/archive/clean-architecture-quality-plan-20261208/tasks/T006-项目规则与领域知识.md`；本任务 requirements-denominator、requirements-table、原答、当期各包 diff 与实物
- **文件 / 符号**：位置与符号 `specs/archive/clean-architecture-quality-plan-20261208/tasks/T006-项目规则与领域知识.md`；本任务 requirements-denominator、requirements-table、原答、当期各包 diff 与实物
- **动作**：按本节先后执行并独立保留该项原始失败。
- **使用场景**：p5-close-reader｜收尾读回｜`GLOSSARY.md` 与原卡｜同时报告漏项与错义｜不在关闭时补造首次验收
- **输出 / 失败**：漏源、同数错配、漏实改、只有研究无验证、只用P5补签P1均失败。
- **边界 / 禁止改动**：归档与旧任务库只读；独立恢复只撤本组改动。
- **依赖**：T001, T002, T003
- **测试层级 / 技能**：后端行为与真实路径回放，skills/backend-testing/SKILL.md；无 UI 或新外部服务。
- **场景 / 夹具或服务**：漏源、同数错配、漏实改、只有研究无验证、只用P5补签P1均失败。
- **RED/GREEN 门禁命令**：`git diff --no-index -- "$EXPECTED_RELATIONS" "$DELIVERED_RELATIONS"`。两参数是本次独立复算与实交的规范化语义关系文件，按源键/子项/符号/去向逐行比较，删关系或换合法错义行要非零，恢复后0。候选从 `git diff --name-status "$BASE" "$DELIVERED"` 重建。BASE 与 DELIVERED 取同一供件者的真实基线及交付 commit；另核 `git diff HEAD --name-status` 与 `git ls-files --others --exclude-standard` 捕获交付外未提交变化。以这三路独立集合对照声明；坏/好副本均完整核。
- **预期退出码**：RED nonzero（下述独立比对断言拒绝坏输入）；GREEN 0（同断言对真实输入）。原件内容另由独立读者逐项核。
- **RED 目标失败**：ORACLE-P5-REVERSE 断言失败：漏源、同数错配、漏实改、只有研究无验证、只用P5补签P1均失败。
- **GREEN 判定器**：ORACLE-P5-REVERSE；断言位置=人读协议，p5-coverage-reader 独立逐源比对并注入三种坏例；对应词表旧/新消费者均须实际走一次。
- **证据**：`quality/evidence/build-code/P5/acceptance/AC-RULES-012/T004/replay.md`，原命令输出由当期 quality/tests/ 持有。
- **覆盖上限**：设计期 reverse-source 只实测计数及两个内存反例，整个实际验证等前包。
- **停止 / 恢复**：缺件退上述原供件者；同版补齐后仅重放此项。
- **完成**：前置：真实命令、输入身份和原输出。在此基础上：四组可从各包实际结果逐条复读，缺真实供件具名影响而不可给整项通过。

## 这一 Phase 怎么验收？

### 验收 1：AC-RULES-012 接手人能复算旧案，判断迁移保留原行为

- **怎么验**：开发完成后，p5-close-reader 按业务问题从 `specs/api/contract.md` 运行真实 verify；从归档日志跑 `tests/contract/decision-chain-module.test.mjs` 和真实 CLI，从原始答复与源代码独立核 T001–T004 的反例及恢复。
- **测试数据从哪来**：`tests/contract/card05-runtime-target-behavior.test.mjs` 的非零回执、四个归档样本和 S5/S6、P1–P4 的同版实交与变更、原 PRD 和 T006 四组。无第二个真实项目时，可按 talk/02 在隔离目标根走一次正常采用与更新，结论限于隔离搬运；另用隔离目录制造坏例；记录入口、cwd、完整输入与返回。
- **怎样算通过**：`tests/contract/decision-chain-module.test.mjs` 六样本保旧行为，入口、索引与词条实际能汇到同一合同，非零回执可读，历史不可复算点逐名保留；独立读者检出漏源、同数错配和上游拿掉实改项。首次验收及下游实际接受均在当期原件。
- **证据是哪一份**：`quality/evidence/build-code/P5/acceptance/AC-RULES-012/` 下的 `replay.md`；陌生人首步、首读/首改/命令及停句在 `quality/evidence/build-code/P5/acceptance/AC-RULES-012/face-1/readback.md`。回放与交付逐文件 sha256 相等，差异退回该写主。
- **补验原件与上限**：按 T002「捕获合同欠账」读取同源、五正五负、三情形和真实下游入口选择，缺任一证据保持 incomplete，掉换回执判失败。T001 更正被改成虚假历史归属、T003 卡指向错误调用或合同、T004 供件只有 P2 旧边时，独立读者必须指出具体错误并在恢复后重走。实际业务验收在前四包真实交件后发生。
- **谁判**：p5-judge，未参与写卡和实施的独立判者，根据实际原件给各任务结果，再汇总。
- **什么条件停手**：任一负例仍能判绿就停该支，回对应 T001–T004 实施者，各自回退复原，修后只复验受影响面。
- **证明哪几条需求**：R-12.01–09，FR-RULES-012，AC-RULES-012。
- **下游角色**：另一子代理｜p5-close-reader 与实施者不同上下文｜取得真实错误回执、读取清理记录并保留其接受动作于 `quality/evidence/build-code/P5/acceptance/AC-RULES-012/replay.md`。

## 下一消费者拿什么继续？

P1 owner 为 AC-RULES-001/004 追加同一 `quality/evidence/build-code/P5/glossary-cleanup.md`，注明 P5 执行日期、实际范围和 P1 当期证据。stage-close 沿 `skills/stage-close/SKILL.md` 的 AGENTS 十节维护检查点读取已经完成的原件。P5 不把首次清理留给关闭者；缺字节或历史独立证据只在相应行记未知。T009/T011 实际整链与自动选测回原任务，P5 的局部行为不得冒充上游通过。

T011 从本卡验收目录的 `replay.md` 进入 `T004/t011-selection-input.md`。P5/T004 在最后一写和上述漂移回归之后按 T006 原卡附录二 L124–125 交同版逐条表：基线与最终提交、含未跟踪实物的差异/摘要、词条锚、合同正本、完整相对路径与作用域符号、真实业务动作、直接或间接 caller、具名长期测试、可执行命令和当次回执及输出 SHA。P2 的未变关系按同版逐项复核；变过的 decision-chain 边用 P5 的最终卡、调用和 T003 当次回执替换。T011 接手读者从实际 diff 的 `checkCommitment` 定位 `judgeTone`，沿卡与真实用例找到上文 `domain judgment names the same tone/state defects`，打开同次输出并写下自己的选择理由和版本核对；不要求现在运行 T011 全局选测。隔离换回 P2 版本、藏掉一条实改边或换一个同名私有符号，均须拒为选测依据，记具体缺边、影响、前写者/模块 owner 和补交条件。已核项可交，诊断项保未知。本次接手记录随该表回链，实际选测执行仍归 T011。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#需求-12修复阻碍真实使用的旧问题`
- **写入集**：`phases/index.md#execution-index` `sha256=16122a291ec258fce61c80cfeefb4e2c18aba05978a291031de120dea8fafb0c`
- **依赖**：P1, P2, P3, P4
- **消费者**：stage-close 收口读者、P1 词表维护者、旧链调用方
- **gate_cmd**：`npx --no-install vitest run tests/contract/decision-chain-module.test.mjs`
- **oracle**：ORACLE-DEMO-002；断言位置=tests/contract/decision-chain-module.test.mjs 六样本；另按本卡四项独立人读协议。
- **evidence_path**：planned: `quality/evidence/build-code/P5/acceptance/AC-RULES-012/replay.md`
- **STOP**：缺前包供件由对应作者补；原始证据缺失标记未知，警告或时序改变退迁移一组。
- **覆盖 AC**：AC-RULES-012
- **Done**：前置为目标命令实际 argv/cwd/exit/raw；完成条件为上述四项实际读者各自检出坏例且复原后接受，包含 T002 当期真实下游读回、T003 卡漂移坏例、T004 最终选测供件与 P3/P4 共享底板复核。AC-RULES-012 当前 incomplete，等前四包、当次实施及独立判者。
