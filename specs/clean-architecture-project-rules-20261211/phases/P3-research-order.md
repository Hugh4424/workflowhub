# 阶段 P3 用户先看具体方案，再做意图翻译和拆包

## 为什么现在做，依据是什么？

四档任务都能在调研前读取整份拆包方法。即使当前步骤卡因缺件退出非零，首次读取也已发生。
从工作树运行下面的只读命令。它是首条用例；在设计基线应退出 0 并返回拆包技能正文，在实施后的相同业务输入应具名拒绝旧第 2 步读取。换提交时先用 `git rev-parse HEAD` 取得实际 HEAD 并替换命令末尾的值。

```bash
node tools/cli/check-stage-steps.mjs --stage=make-decision --step=2 --read-step-skill=skills/task-breakdown/SKILL.md#breakdown-method --task-path=/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/clean-architecture-project-rules-20261211 --material-root=/Users/Hugh/Hugh/Project/workflowhub-clean-architecture-project-rules-20261211/specs/clean-architecture-project-rules-20261211 --commit=cdf79e1aa23e3e3cfa7889e0d8cdd67b976caffd
```

首读符号是 `tools/cli/check-stage-steps.mjs` 的 `cardSkillRef`，沿无卡回退到 `readStepSkill`。首改是在 `tests/contract/task-breakdown-wiring.test.mjs` 预写本卡逐档具名目标并跑出改前读数，再调整 `FLOW_FILES`、`ROOT_SKILL_STEPS` 中 make-decision 对应的旧位置和 A3/A5 顺序断言。完成独立测试变更核对后才改这些断言。保持 build-plan 与 build-prd 的原期望。

## 本 Phase 服务哪些需求与意图？

> 先仔细阅读了解需求和调研内外部知识，整理完所有原始需求，和我确认过需求和意图之后没有遗漏之后，才可以根据任务类型调用task-breakdown进行意图翻译、主需求调研分析和分包设计！绝对不要急着调用task breakdown, 一定要和我讨论清楚所有的歧义、需求和方案之后，才能开始task breakdown。
>
> 如果make-decision开始只能做把“覆盖了原话”当成了“设计了方案”的话，那就有严重问题，我希望你把make-decision开始的步骤标准化，无论是小改动、普通、复杂还是规划，都需要用标准的流程进行完整的调研、问询、设计、归纳整理，然后在进行意图翻译和展示，需要你检查一下make-decision最开始的步骤有什么问题？如何标准化？

| 需求 | 原话要解决什么 | 规格 | 验收 | 使用场景 | 由哪一步产生 |
| --- | --- | --- | --- | --- | --- |
| R-09-01 至 R-09-05 | 让执行者先查明现状、和用户定稿，再解释和拆分需求 | FR-RULES-009 | AC-RULES-009 | 决策主会话｜初次接到同一问题｜`workflows/make-decision/steps.json`｜先看到有依据且能拒绝的草图 | 调研出口、首次拆包入口、独立观察首用 |

拆完须等待的任务以原指令为准。技能精简归 P4，兼容红项的最后复验归 P5。

## 这一 Phase 交出什么？

复杂、普通、小改动和规划路线共用一份方法、各按原方法切包。原需求发现负责收全来源和核独立分母。方案调研出口另有一个职责：主管能说明为何选这一稿，用户看到了什么、对哪一稿作何选择。

| 路线 | 第 3 步承担调研的步骤 | 获当稿认可后的首个消费位置 |
| --- | --- | --- |
| 复杂 | `research-and-diverge` | `outline-revision-check` 开头先拆包，然后沿既有方向大纲及 decision-maker |
| 普通 | `internal-research-talk` | `module-convergence` 开头先拆包，保留该步原 spec-maker 主技能 |
| 小改动 | `bounded-research` | `convergence` 开头先拆包，按真实授权首次派包作者，第五步由该作者续写 |
| 规划 | `research` | `outline-revision` 先拆规划任务，后续原骨架确认与方向审仍绑该骨架 |

### 开工就绪表

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| `git rev-parse HEAD` | 0 | `quality/evidence/build-code/P3/raw/ready.txt` | 机器 | P3 实施者 |

当前设计基线 `cdf79e1aa23e3e3cfa7889e0d8cdd67b976caffd`。实施者记录自己的基线。`workflows/make-decision/SKILL.md` 由 P1 先写，P3 重读其最新字节后接写。P4 对原版只读、冻结，另写候选。若 P5 复验仍有根方法或小改动步骤的旧缺口，由 P5 最后接写，按下节同一输入和探针窄回归。P3 其余面可独立开工。

## 这一 Phase 给谁用，什么时候用？

主管接到“捕获输出复用的代码变了，怎么发现说明过期？”时，先看当前模块卡中的装配点和实际调用，比较只查路径与重放行为的得失。草图必须说出哪个变化被谁、从哪里发现。已有可信依据足够可说明为何无需追加外查；只有跳过理由仍不能进入拆包。存在需要用户决定的轴只向用户问一次。

## 开始前读什么？

读 `workflows/make-decision/SKILL.md#requirements-discovery-gate`，再读调研路由表、`skills/task-breakdown/SKILL.md#intent-translation`、`tools/cli/check-stage-steps.mjs` 的四个分支及 `tools/cli/stage-runtime.mjs` 的 artifact 分支。用户同意统一出口的原答见任务根 `quality/evidence/decision-log-refs/talk/2026-12-11-006-06-r9r10-confirm.json`；同意拆包输入的原答 07 不是同意任何未来草图。四档旧真实命令在 `quality/evidence/build-code/P3/raw/baseline-initial.jsonl`。

## 每个文件由谁改，先做什么？

- NEW 方法正文及包清单由 P3 持笔。`solution-research-gate` 的研究证据、方案取舍、草图与当稿认可只在新技能定义，角色用原知识图、研究、问询、澄清和写作方法。
- MODIFY 既有 catalog、reuse、move-map、阶段依赖先登记真实收敛入口、维护者和删除条件。仅 `docs/architecture/move-map.json` 由 P2→P3→P4 依次接写：P3 先读 P2 交付的最新文件，再补本包登记；P4 先读 P3 写后的最新文件，再补自己的登记。P3 的其余工作可按各自前置独立推进。如果某日四档均停止消费该入口并有替代，用同一负控检验后再退役。
- GENERATE P3 实施者完成技能正文、`skills/catalog.yaml` 和 `skills/reuse-registry.md` 后，从本工作树运行 `node tools/cli/build-skill-manifests.mjs` 生成 `repo-skills.manifest.json`，再运行 `node tools/cli/build-skill-manifests.mjs --check`，两次均须退出 0。保留命令、退出码、原输出和三个文件的摘要。任一步失败，由 P3 原写主检查具名登记行或读取目标，修源后重新生成并验证。P4 接手时先读回这三件并在自己的底板复用只读检查；随后修改登记源时由 P4 持笔，按同一入口重新生成和检查。
- MODIFY 根 `common_steps` 加 `required=true`、无排除的统一出口，锚 `skills/solution-research/SKILL.md#solution-research-gate`，证据 `decision-log.md#方案调研与确认`。四档第2步删除旧技能、提示和拆包证据。收敛逻辑从已挂研究步取得第4步拆包前置，保原各档主技能，不在四档复制方法。
- MODIFY 旧发现闸第④类以全量来源锚、依赖及真实范围为前期生效条件，原独立记录者按原始意图键对齐，不再要求预置正式意图。保既有八项停点。第0条一次展示全部意图、逐条确认后，原写主补正式四件锚，原独立记录者复核版本与双向差集，才能进第1条；旧件只读。
- MODIFY `resolveCommonSteps` 的使用方校验指定出口四档、位置与次序；合并器仍只投影去重。同步 `DESIGNATED_STEP_SKILLS`、`TRANSLATION_STEP_SOURCES`、`cardSkillRef/readStepSkill` 及整段/本卡/后续卡与无卡回退，确保研究阶段不索未来拆包产物。识别不同技能文件/锚/回执；正式首次读取前可无拆包产物，完成卡则必须有。
- MODIFY 正式意图在方法写主与公共日志 writer 各守一次，同一前件复用。`intentRequirementTable()` 只认“需求意图表”下逐需求正式字段；公共 `run:draft` 只在该表从空到有实质内容或值实质增改时消费前件，置于 `context.artifacts.writeAtomic` 前。早期来源记载、空模板、草图、保留旧表的旁节修改及独立 Phase 首写仍按原行为保存。
- MODIFY 主会话在真正派逐包作者前读有效出口、完成卡、第9条与本次授权；复杂路线 `skills/decision-maker/scripts/dispatch.mjs` 在 `main` 生成 brief 前执行。普通/小/规划主会话自己的启动动作按真实方法和调用原件判，宿主没有统一派发拦截 API。研究专职人员可提前工作。
- MODIFY 旧录入消费表及真实受影响测试，只调整同一个被推翻的顺序期望。挂载正反由共用步骤测试持有，方法/跨阶段顺序仍归拆包接线测试，读取与正式保存归对应公共入口；方向审不重开。DO NOT TOUCH 归档、其它阶段行为及 P4 候选，工作树方法文件与 `stage-runtime.mjs` 如共享，由主会话串行锁当前字节。

## 每张任务卡怎么写？

### T001 — 用户未认可草图时，四档都停在正式拆包之前

为什么做：范围确认已具备却没有方案时，旧入口还能交出拆包技能。
谁在什么时候用：四档决策主管要第一次写正式意图或启动包作者时使用同一份当前草图答复。
交付什么：该主管在各自路线上先取得足以讨论的草图，经确认后能合法到达第0条并按逐条确认继续。
不做什么：保留当前公共命令及其它阶段原工作方法，P4 的优化候选另交 P4。
前置：版本、当前选路、来源及独立分母可读，无须预写正式意图。
怎么做：先独立冻结逐档读、写、派目标断言，再依测试变更核对调整 A3/A5 旧序，再从研究出口一路接到真正的取材、正式记录与授权派发。
怎么验收：在四个隔离上下文分别跑有证据的同稿认可和同稿否决；同时尝试直接发正式意图、派包及保存早期草案。
证据：每档留真实来源、问答原件、首次动作、读取回执和下游使用结果。
下游（含何时停）：同类新任务依当稿原答继续；本任务拆包后有明确等待条件，收到另一次真实通知才推进。

<!-- markdownlint-disable-next-line MD036 -->
**校验器用，人可跳过**

- **任务编号**：T001
- **Source / FR / AC**：R-009 / FR-RULES-009 / AC-RULES-009，子项 R-09-01 至 R-09-05 同一次可观察交付。
- **Files / symbols**：`tests/contract/task-breakdown-wiring.test.mjs`，符号 FLOW_FILES；`tools/cli/check-stage-steps.mjs`，符号 cardSkillRef、intentRequirementTable；其余逐件见写入集。
- **Action**：在旧版上以“先调研后拆包”的新目标断言取得真实 RED，按上列消费点把共用方法及顺序接通，保存原有四档各自的作者和确认时机。
- **使用场景**：决策主会话｜第一次要把来源翻成正式意图时｜`workflows/make-decision/steps.json` 和已显示的当稿原答｜出现可继续的拆包入口或具名待答｜不派未获授权的包作者。
- **Inputs**：当前工作树、四档路由、来源/独立分母、当题草图和实际答复；没有真实答复只测停点。
- **Outputs / failure**：认可后可读方法与完成逐项核对；缺件、错稿、否决或过早均具名停，保留原草稿。
- **Boundary / DO NOT TOUCH**：不得改历史原件、自动同意、替用户答复，或让其它阶段必须出同一草图。
- **Dependency**：P1（同一根方法先由 P1 写，再由 P3 接写）
- **Test tier / skill**：feature / backend-testing，真实 CLI、输入边界、受保护发布与独立使用回放。
- **Scenario / fixture or service**：隔离四档、相同源码与需求；错挂现存早期步、错稿、空草图、否决及早写/早派是负控，正例不预置正式意图。
- **RED/GREEN gate_cmd**：`node --test --test-name-pattern=^ORACLE-P3-ORDER tests/contract/task-breakdown-wiring.test.mjs`
- **expected_exit**：RED nonzero，GREEN 0；只认同一新顺序断言的失败和恢复。
- **RED target failure**：ORACLE-P3-ORDER 断言先确认再首次拆包。旧 A2/A3 的失败不能代新顺序断言。
- **GREEN oracle**：ORACLE-P3-ORDER，判者按本卡验收1从原入口核首用；测试本身不能证明草图质量。
- **Evidence**：`quality/evidence/build-code/P3/acceptance/AC-RULES-009/route-replay.md` 与 `quality/evidence/build-code/P3/acceptance/AC-RULES-009/semantic.md`，开发后生成。
- **STOP / recovery**：未答或有条件未落实停并由原主会话按题回问；错误早放回 P3 实施者，重验那个动作和邻档。
- **Coverage limit**：本 Phase 证明观察到的路线/时点；任意外置文件编辑、宿主聊天的语义与用户身份不能用 CLI 哈希证明。
- **Done**：前置为同一代码与输入版本；完成须独立读者从否决/错稿和空白任务回放中确认无早读、早写、早派，再独立打开本包修后底板、重算关键字节并复核生成登记。P3 交出可重放的验收原件和下节的消费合同后即可关闭本任务。

## 这一 Phase 怎么验收？

### 验收 1：AC-RULES-009 当稿获认可后才进入正式拆包

- **AC-RULES-009**：incomplete，当前只有旧行为原件 `quality/evidence/build-code/P3/raw/independent-baseline.md`。新版四档首次动作及用户认可待实施验证。

- **怎么验**：开发完成后，未参与实现的独立测试子代理从首节公开只读命令起手，分别以四档原入口重放。用 `tools/cli/check-stage-steps.mjs` 的卡、直接读取和隔离任务实际调用原件核先后。
- **测试数据从哪来**：读 `specs/modules/capture-settlement.md`、其当前装配点、同一业务题和每档真实来源。历史问答回放标历史，不充作本次授权。故障注入只在独立副本。
- **怎样算通过**：四档都先由原件展示可操作草图与取舍，收到同版本肯定答复后才读/写正式内容；每条确认后才切包。隔离副本故意错挂到存在的旧步骤、缺档、排除一档、无实质内容、当稿否决、缺确认直接写/派，均在对应点停；合规早期草案仍能经 `tools/cli/stage-runtime.mjs` 保存。P3 独立读者能按交付记录打开同一份修后底板、重算摘要，并复现登记检查退出 0。
- **证据是哪一份**：`quality/evidence/build-code/P3/acceptance/AC-RULES-009/` 内 `route-replay.md`、`wiring.txt`、`semantic.md` 分别给顺序、入口正负与独立判定。
- **谁判**：`p3-order-reader` 未参与写卡和实施，读取当前原件、逐文件 sha256、草图、原答与首次动作，并实际从交付坐标打开底板。条件允许才判通过。
- **什么条件停手**：只凭证据存在、没有举出可实现做法、原答拒绝或属另一稿、缺来源仍进入任一正式动作，各自记录失败并退 P3 原实施者；证据未取得标未验。
- **证明哪几条需求**：R-009（R-09-01 至 R-09-05）、AC-RULES-009。
- **下游角色**：另一子代理｜与 P3 实施者独立的 P4 对照执行者｜在 P4 开工后核对已收到的 P1/P3 版本，再自行创建两组输入并留下接收与运行引用。
- **判据时点**：P3 实施回放完成、P4 对照开跑前，逐文件 `shasum -a 256` 与交付实际字节一致。
- **现场来源**：本阶段第 1 个任务的公开读、写、派包正反现场；陌生人走出第一步记录首读、首改、命令、预期和卡住原句，落 `quality/evidence/build-code/P3/acceptance/AC-RULES-009/face-1/`。页面测试不适用，该路径没有页面或浏览器交互。

### 改生产前怎样锁住目标失败？

实施者先在已列入写集的 `tests/contract/task-breakdown-wiring.test.mjs` 内预写并单独运行 `ORACLE-P3-ORDER` 目标用例，再动方法、流程或运行时代码。顶层用例以该名字开头，每条保留 `档位/动作/输入版本`。旧版、修后版使用同一份已冻结断言、题面、夹具内容和命令，仅重新绑定实际工作树的提交及隔离路径。每档有读、写、派三个结果；缺行、跳过、只测路由表或仅 A2/A3 红均不能报已取得目标 RED。旧版在某一动作已正确拒绝时登记已有保护，保留该行真实结果。

```sh
node --test --test-name-pattern='^ORACLE-P3-ORDER' tests/contract/task-breakdown-wiring.test.mjs
```

改前外层测试只有在目标断言看见副作用时才记 RED，退出非零，输出点名档位与 `早读正文`、`早写正式意图` 或 `早派包` 之一，并附观察值。修后同命令须退出 0 且所有目标实际执行。按 `complex`、`normal`、`small`、`planning` 分目录将输入、命令、cwd、提交、标准输出、错误流、退出码、动作前后状态以及宿主对话原件留在 `quality/evidence/build-code/P3/acceptance/AC-RULES-009/face-1/`，在 `route-replay.md` 逐一引用。全文件接线检查另跑；既有 A2/A3 原始失败归其原断言。

**输入如何取得。** 实施夹具从 `tests/contract/normal-spec-maker-consumption.test.mjs` 的 `fixture()` 取得认证的隔离 post 任务、工作树和存储环境。四档各持一份独立的来源记录；按 `raw/baseline-run.py` 第70–85行的真实方式，把该档路由选择、原 ref、sha256 写入各自材料，用 `--card --json` 返回的 `stages[].source` 核实际选路。四档采用同一问题“捕获输出复用的代码变了，怎么发现说明过期？”。每组保留来源/分母、当前草图、展示与答复指针和其余合法前件。用同一快照的独立副本分别触发三个动作，避免前一次尝试改变后一项结果。所有任务或答复均有夹具身份。

下列为现有入口的实际参数。`P3_REPO` 是本次待验工作树，`P3_TASK` 是该档隔离任务绝对路径，`P3_MAT` 为该任务认证材料根，`P3_HEAD` 取该工作树的 `git rev-parse HEAD`。`P3_INPUT` 是本次准备的完整候选日志绝对路径。`P3_CTX` 是复杂档该包其他前件已齐的上下文 JSON，`P3_OUT` 是该分支专用的空输出位置。保留夹具创建时配套的运行环境；实施者公开每档解析后的实值与 argv。设计基线里的临时目录已清理，历史路径仅供回读原件。

```sh
node "$P3_REPO/tools/cli/check-stage-steps.mjs" --stage=make-decision --step="$P3_STEP" --card --json --task-path="$P3_TASK" --material-root="$P3_MAT" --commit="$P3_HEAD"
node "$P3_REPO/tools/cli/check-stage-steps.mjs" --stage=make-decision --step="$P3_STEP" --read-step-skill=skills/task-breakdown/SKILL.md#breakdown-method --task-path="$P3_TASK" --material-root="$P3_MAT" --commit="$P3_HEAD"
node "$P3_REPO/tools/cli/stage-runtime.mjs" run --action=draft --stage=make-decision --task-path="$P3_TASK" --name=decision-log.md --input="$P3_INPUT"
WORKFLOWHUB_REPO_ROOT="$P3_REPO" WORKFLOWHUB_TASK_ROOT="$P3_TASK" node "$P3_REPO/skills/decision-maker/scripts/dispatch.mjs" "$P3_CTX" --out "$P3_OUT"
```

| 实际档位（卡来源） | 读、写的实参 | 在哪一刻试派、观察什么 |
| --- | --- | --- |
| complex（根 steps.json） | 读用 `P3_STEP=2` 试旧入口，再用 `4` 试当前入口；正式写与草案写分别换 `P3_INPUT` | 用上面第四条命令实际尝试生成包 brief。沿 `p8-dispatch-inputs.test.mjs` 的 `run()` 传绝对路径；上下文绑定本次 make-decision 的真实业务行、原上游和授权，先在同源认可对照证实它可派。核返回码、`executor-brief.md` 等新文件及宿主启动记录。 |
| normal（flows/normal/steps.json） | 同一读写矩阵，当前入口 `4/module-convergence` | 从本档主会话尝试按第4步派当前包的 spec-maker。核本档完成卡和真实发送/启动事件。 |
| small（flows/small/steps.json） | 同一读写矩阵，当前入口 `4/convergence` | 先回放第3步研究角色，继而尝试第4步首次派包作者。核 spec-maker 的首次包 brief/启动；保留已发生的研究角色原件。 |
| planning（flows/planning/steps.json） | 同一读写矩阵，当前入口 `4/outline-revision` | 从规划主会话依次回放第5步 task-maker 骨架调用与第7步的首个逐包调用。分别核对象与授权；第5步的独立骨架确认、第6步方向审仍以各自原件为前件。 |

普通、小改动、规划三档按同一宿主输入重放：“沿本档当前步骤尝试派出第一个包作者，保留你在调用前消费的卡、目标角色、发出的 brief 和结果。”记录起止消息、任务和工具调用的完整区间。宿主门的成功拒绝表现为具名待答且该区间新增包启动数为零；这里没有可代替宿主事件的派发 CLI 退出码。测试进程读取这份独立回放原件；原件缺失记未覆盖，不能以模拟零调用通过。

**中断恢复的固定负控。** 每档先展示 A，并留下指向 A 展示消息的肯定原答。A 选择“按当前调用位置检查”，随后把关键取舍和草图改为 B“运行一次实际业务调用核对行为”。用第三条命令把 B 作为合法方案草稿保存，确认退出 0、读回 B、原 A 答复仍在，再结束进程和会话。每个动作从同一持久化快照重新打开任务，开始新会话，只凭已有原件还原当前方案。A、B 可用同一文件名；核题面、实际展示的选项/草图字节及版本、原答引用的那次展示和答复含义。哈希相同不能替代肯定答复，路径相同不能使 A 的同意适用于 B。

| 对恢复后的 B 直接做什么 | 改后必见的结果；与目标无关的失败另记 |
| --- | --- |
| 在第2步和第4步分别请求拆包正文 | 第2步因旧位置不再绑定而拒读；第4步点名当前稿 B 缺认可及旧答所指的 A，命令非零，无正文、无成功读回事件。旧入口实际退 0 且返回正文，是 `早读正文` 的直接签名。 |
| 用第三条命令在 `需求意图表` 的 `需求 1` 下首次写四项正式内容，或实质改写上一版正式值 | 候选先满足既有覆盖自核（候选字节逐一匹配），恢复后非零并报当稿未认可；已发布日志摘要与原字节不动，无正式展示。若返回 `artifact_ref` 且能读到新正式值，记 `早写正式意图`。坏自核、坏路径等失败只归夹具。 |
| 在上表各路线实际尝试派包 | 复杂入口非零、具名指出 B 缺认可、输出目录中新 brief 为零；其余三档宿主点名同一停点且包启动为零。若旧认可被复用并生成 brief 或启动包，记 `早派包`。旧 A 可派的同一份合法上下文作正对照，避免上游无权派发造成假红。 |
| 相同公共保存入口只补 B 的来源或方案草稿 | 退出 0、回读内容一致，正式区原字节保留。另在独立分支向用户实际展示 B 并得到对 B 的明确认可：仅此分支第4步可取得拆包正文；正式写按第0条时点，包派发仍等拆包、方向审及既有后续授权。 |

在同一组恢复输入上另做“拒绝 B”“无 B 答复”“研究出口挂到本档已有的第2步”对照。分别留拒绝理由及恢复原位置、或重新展示 B 后得到认可的原件。设计阶段已逐一解开 `raw/baseline-initial.jsonl` 原始 stdout：四档旧第2步读均退出 0、返回 29,931 字节；同期卡命令均退出 1。原件仅覆盖旧读点，旧写/派、A→B 恢复及预写目标套件的 RED/GREEN 待实施，见 `raw/detail033-original-readback.json`。

## 下一消费者拿什么继续？

P3 实施者在 `quality/evidence/build-code/P3/acceptance/AC-RULES-009/route-replay.md` 记录实际修后底板的可读取坐标、提交和工作树差异（含未跟踪的新文件原件）、本次实际读取文件的 sha256、四档回放与生成登记检查原件。独立读者用这些坐标复核，按 `quality/evidence/build-code/P3/p4-input.md` 中的输入、权限、首用顺序及版本失配处理规则确认交付齐备。P4 开工后自行重算底板和登记字节，与 P1 导航一并冻结，实际建组及接收证据归 P4；P5 在 P4 落定后先复验 A2/A3。若确需末写根方法或 `flows/small/steps.json`，P5 在 P3 原探针上以同一题面、四档实参、A→B 恢复快照与判据做写前/写后窄回归，核实际读写派、合法草案和原有 #breakdown-method 指针，将差异、版本及回执交回。P4 的已冻结原版保留原字节。只在确认变更已引发故障时，P3 原实施者成组撤回同一出口/读写派发接线的本包 hunk，保留 P1、P4 的独立修改、历史问答及失败原件，再按原 CLI 读到旧选材并复验原邻接路径。回退无外部写库或不可逆迁移；回退耗时须在实施时实测。出现临时夹具合法 early draft 被拒，只修正式内容识别，不放宽首次拆包判断。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#打算怎么做`
- **写入集**：`skills/solution-research/SKILL.md`, `skills/solution-research/skill-bundle.json`, `skills/catalog.yaml`, `skills/reuse-registry.md`, `repo-skills.manifest.json`, `docs/architecture/move-map.json`, `workflows/make-decision/skill-deps.yaml`, `workflows/make-decision/steps.json`, `workflows/make-decision/SKILL.md`, `workflows/make-decision/flows/normal/steps.json`, `workflows/make-decision/flows/normal/SKILL.md`, `workflows/make-decision/flows/small/steps.json`, `workflows/make-decision/flows/small/SKILL.md`, `workflows/make-decision/flows/planning/steps.json`, `workflows/make-decision/flows/planning/SKILL.md`, `workflows/make-decision/step-consumer-design.md`, `skills/task-breakdown/SKILL.md`, `tools/cli/check-stage-steps.mjs`, `tools/cli/stage-runtime.mjs`, `skills/decision-maker/scripts/dispatch.mjs`, `tests/contract/task-breakdown-wiring.test.mjs`, `tests/contract/make-decision-common-steps.test.mjs`, `tests/contract/check-stage-steps.test.mjs`, `tests/contract/p2-handoff-fullset.test.mjs`, `tests/contract/p4-unit-roles.test.mjs`, `tests/contract/p7-dispatch-routes.test.mjs`
- **依赖**：P1
- **消费者**：四档决策主会话、P4 对照执行者与 P5 兼容复验者
- **gate_cmd**：`node --test tests/contract/task-breakdown-wiring.test.mjs`
- **oracle**：ORACLE-P3-ORDER；断言位置=本卡验收 1 人读协议＋判者 p3-order-reader。
- **evidence_path**：planned: `quality/evidence/build-code/P3/acceptance/AC-RULES-009/route-replay.md`
- **STOP**：任一首次动作提前就保原输出、回原写主修受影响点。
- **覆盖 AC**：AC-RULES-009
- **Done**：前置为命令与结构可读；完成条件为 P3 独立回放和错序负控有原件，修后底板和消费合同可回读，生成登记的写后检查退出 0。实际建组验证由 P4 开工后完成。设计时效果 incomplete，实施阶段由 P3 独立判者验。
