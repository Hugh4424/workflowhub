# Phase P19 — 最终字节跑通三类业务，原需求和沿途首判完整汇合

<a id="phase-P19"></a>

本卡给未来最终联合执行者、独立业务读者及原整任务验收者使用。
当前仅交设计，未实施产品、未执行联合业务、未签任何前序或终态质量通过。
生产写集为literal none；证据读写沿认证task handle，不生成新的进度权威。

## 哪些节必须写，哪些可以省？

| 节 | 状态 | 理由 |
| --- | --- | --- |
| 交付/来源/取舍/读源/写序 | written | 指明当前最终输入与各原负责者 |
| 两项Task/验收/反例/就绪/派发 | written | 装载联合与原件汇合各有独立观察 |
| 末验收检查/全部AC汇合/限制 | written | 这是本任务唯一末验收Phase |
| UI/视觉、数据库、服务压测 | not-applicable | 原需与十九项不交页面、新存储或服务 |

oracle指独立判定依据；producer指实际产出方，consumer指实际使用方。
字节身份用于找到同一对象，不能证明对象满足原意。
精确路径、原引文、机器标签和命令是中文行宽规则的具名例外。

## 本 Phase 服务哪些需求与意图？

| 来源 | 意图与本卡责任 | FR与唯一AC |
| --- | --- | --- |
| 父PRD任务七1052、1064—1069、1097—1144；R-008 | 真实入口、消费者、成本和失败来源可核；不长出另一平台 | FR-ROUTE-008；AC-ROUTE-026 |
| 当前日志N-001/N-002/N-008及包4/5/6/12最终决定；原用户3106/3141；已采纳十九项末验收 | 最终全件能装载，普通/复杂/规划实际走到自己的业务物与接收动作 | FR-ROUTE-008、FR-ROUTE-011、FR-ROUTE-012、FR-ROUTE-018；AC-ROUTE-023 |
| 当前日志R-001至R-009、N-000至N-016全部26条和Appendix A全部26条 | 汇合各自原始判定来源、实际产物、首次独立判词及限制，不替前序首次验收 | 全量Source→FR→AC沿spec追踪；本卡末表逐AC消费 |

AC正文只在[规格附录](../spec.md#appendix-a--验收判据唯一权威)。
本卡承接最终装载/三类型联合与最终平台边界首次判断；沿途原判仍归P1—P18。
四个分母分别是26条原需、12个原包、19个Phase、26条AC，互不替代。

三类业务联合中，普通/规划是两条新业务链；复杂是既有流程在最终共享字节上的兼容回归。
复杂回归保本次实际业务物与独立接收，属于共享变更的必要测试面，不新增第三条路线或验收分母。
AC-ROUTE-023原字节不改，普通/规划两链计数与前序各自首判不变。
范围来源为[Root最新裁决转交及作者处置](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P19/2026-11-30-010-p19-two-new-chains-complex-regression-source.md>)；全局同义澄清由唯一规格writer保存。

## 设计必须逐条有源（唯一判据）

每条设计能指到原需；删掉它必须说出哪条需求的具体损失。
宪法与产品原则仅约束方案，不作为新增机制来源。
已有什么、缺什么、为何复用见下节；无源增量删除，漏源具名归原负责者。

| 产出/动作 | 原源 | 删后具体损失 | 结论 |
| --- | --- | --- | --- |
| 最终全字节装配、现resolver真实读取 | N-001/N-002/N-008、包4登记静默丢失原问题 | 源目录有新技能而交付载荷没有仍可假绿 | 保留 |
| 三类型本次实际业务与独立接收 | R-001/R-002、N-000/N-001/N-002/N-015/N-016 | 标签或旧不同字节结果替代实际路线，最终链断无人看见 | 保留 |
| 逐26原需/26AC原首判原件汇合 | 全部原需及十九项末验收决定 | 局部未验、原题错配或未取得会被总pass遮掉 | 保留 |
| 终态完整diff与真实caller/来源边界 | R-008；父PRD1082—1084 | 未声明平台、历史写或权限扩张被声明清单漏掉 | 保留 |
| 新调度器、collector、判分器、账本、provider轨、额外public入口 | 无 | 没有原需损失，增加第二控制面 | 删除，不入写集 |

F5沿现检查器不加门；F8复用原release/resolver与认证证据；F10只补最终组合观察；
F11只限制未证的对应面，不凭质量缺件冻结同任务安全修复。
命中意图单源、消费者实用、历史只读、显式失败和根本没做必拒原则。

## 这一 Phase 交出什么？

原整任务验收者能同时看到：最终交付字节实际走完三类业务；全部原需与沿途首判可追，
并从真实终态差异裁决平台边界。两项缺一项都不能声称本任务完整通过。
为什么这条能解决：局部正确不能证明装配后仍可用，汇总绿也不能补原独立验收。
对应原问题/FR：登记静默遗漏、两路线走同一路与首判责任后移；功能需求八、十一、十二、十八。
残余/未闭环：当前未来业务原件尚未产生；只能计划，不能用本次设计读取冒通过。

| 组织候选 | 适用条件 | 取舍 |
| --- | --- | --- |
| 全量重跑并由末段补签全部业务 | 原件完全不可用且原owner重新承接首判 | 否；抹责任、重复取证且易改历史 |
| 只拼沿途pass及登记清单 | 不存在最终组合变化 | 否；漏最终装载与跨包真实接缝 |
| 最终全件三业务＋逐源首判原件汇合 | 当前十九项供件能逐项交回 | 采用；只跑最终字节必要联合点，前序失败回原writer |

两个Task同交一个最终联合结果，分别判AC23与AC26/全量原件汇合。
不按准备、跑检查、写报告横切，不把P16两项或规划旧新入口并成一条pass。

## 开始前读什么？

本卡Task根为/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130。
下列quality路径相对该根；仓库相对路径从认证worktree解析。
父PRD为`specs/archive/delivery-quality-reform-20261121/prd.md#task-7-reading`；当前日志为`specs/delivery-quality-routing-cost-20261130/decision-log.md`。

| 首读实源/符号 | 用途与当前事实 | 供件者/期限 |
| --- | --- | --- |
| 父PRD任务七；当前decision-log全文26条/12包；spec全局接口及Appendix A | 原量词、否定、阶段/类型边界和唯一判据 | 原材料owner；P19开工前 |
| quality/evidence/decision-maker/p1至p12的research.md、design.md、handoff.md | 全12包终案及原冻结/延期/待办；不只读后续卡摘要 | 原包owner；逐源汇合前 |
| `quality/evidence/build-plan/source-recovery/2026-11-30-004-initial-product-choices.json`、`quality/evidence/build-plan/source-recovery/2026-11-30-001-n013-question-and-reply.json`、`quality/evidence/build-plan/source-recovery/2026-11-30-002-n014-question-and-reply.json`、`quality/evidence/build-plan/source-recovery/2026-11-30-005-original-interaction-and-intent-confirmation.json` | 原模型题面与真用户答分开，定位原确认对象 | 原source-recovery供件者；判断原需前 |
| `quality/evidence/build-plan/final-source-reader/2026-11-30-002-sketch-owner-and-n009-adjacent-acceptance.md` | N009模型945→真人952引用确认；草图四处原维护义务 | 现source-reader；逐源汇合前 |
| `quality/evidence/build-plan/phase-contexts/quality/2026-11-30-022-p13-c08-case-type-source-correction.md` | C08真实选复杂，禁止作为真实normal正例 | 原类型source owner；样本取用前 |
| runtime/distribution/skill-bundle-release.mjs的resolvePortableStageFiles/buildSkillBundleRelease/validateSkillBundleRelease | 实际声明闭包和稳定复制，孤立目录可能不入包 | 全部原写主交最终字节后 |
| tools/cli/build-release.mjs的buildRelease/validateRelease | skill-bundle、runner、外层support的真实最终组合 | 原装配提供者；装载前 |
| runtime/stage/stage-skill-runtime.mjs的resolveStageSkillPackages/loadStageSkillManifest；runtime/adapters/local-skill-resolver.mjs的resolveSkillPackage | 从实际最终根读取deps及payload，不以import成功或catalog行代实际载荷 | P9/P10登记writer与装配者；三链前 |
| workflows/make-decision/SKILL.md、steps.json、skill-deps.yaml及三类型当前实际flow | 用户选择真实驱动实际caller；complex走根，normal/planning走各flow | P1/P2/P3/P9/P10/P11/P12当前全件；执行前 |
| runtime/task/final-chain-runner.mjs；tools/cli/check-stage-steps.mjs；tools/cli/stage-runtime.mjs | 现材料读器/public run与verify消费，不新建业务入口 | 原reader owner；每相关捕获前 |
| runtime/task/task-handle.mjs的openTask/appendRecord/captureCommand/readRecordBytes | 认证保存、原件不可覆、同对象读回 | 本执行者与独立读者；保存/取用前 |
| P1—P18实际卡与index各行，P3原四消费者、P9两结果、P16两结果、P18/T001 | 真实生产写序、业务对象、原首判、限制与修复去向 | 各原Phase作者/独立首判者；各对应判断前 |

原包三件的逐包直达定位如下，全部相对任务根，原件本身不改写。

| 原包 | 研究/设计/交接原件 |
| --- | --- |
| 包1 | `quality/evidence/decision-maker/p1/research.md`、`quality/evidence/decision-maker/p1/design.md`、`quality/evidence/decision-maker/p1/handoff.md` |
| 包2 | `quality/evidence/decision-maker/p2/research.md`、`quality/evidence/decision-maker/p2/design.md`、`quality/evidence/decision-maker/p2/handoff.md` |
| 包3 | `quality/evidence/decision-maker/p3/research.md`、`quality/evidence/decision-maker/p3/design.md`、`quality/evidence/decision-maker/p3/handoff.md` |
| 包4 | `quality/evidence/decision-maker/p4/research.md`、`quality/evidence/decision-maker/p4/design.md`、`quality/evidence/decision-maker/p4/handoff.md` |
| 包5 | `quality/evidence/decision-maker/p5/research.md`、`quality/evidence/decision-maker/p5/design.md`、`quality/evidence/decision-maker/p5/handoff.md` |
| 包6 | `quality/evidence/decision-maker/p6/research.md`、`quality/evidence/decision-maker/p6/design.md`、`quality/evidence/decision-maker/p6/handoff.md` |
| 包7 | `quality/evidence/decision-maker/p7/research.md`、`quality/evidence/decision-maker/p7/design.md`、`quality/evidence/decision-maker/p7/handoff.md` |
| 包8 | `quality/evidence/decision-maker/p8/research.md`、`quality/evidence/decision-maker/p8/design.md`、`quality/evidence/decision-maker/p8/handoff.md` |
| 包9 | `quality/evidence/decision-maker/p9/research.md`、`quality/evidence/decision-maker/p9/design.md`、`quality/evidence/decision-maker/p9/handoff.md` |
| 包10 | `quality/evidence/decision-maker/p10/research.md`、`quality/evidence/decision-maker/p10/design.md`、`quality/evidence/decision-maker/p10/handoff.md` |
| 包11 | `quality/evidence/decision-maker/p11/research.md`、`quality/evidence/decision-maker/p11/design.md`、`quality/evidence/decision-maker/p11/handoff.md` |
| 包12 | `quality/evidence/decision-maker/p12/research.md`、`quality/evidence/decision-maker/p12/design.md`、`quality/evidence/decision-maker/p12/handoff.md` |

原包研究/设计/交接可能彼此有旧时态矛盾，以真原答、当前日志有效决定和spec为准。
不沿旧包2已撤销删除small、不沿旧包12错normal、不沿包6延期删除或旧卡指纹求绿。
版本观察165b422b不是所有实施before；before按原Phase首次修改前已接前写者完整组取。

### 开工就绪表

require_readiness:true；下表只计划未来开工，不冒当次已跑。

| 命令 | 期望 | 证据 | 机器或人判 | 负责人 |
| --- | --- | --- | --- | --- |
| shasum -a 256 runtime/stage/stage-skill-runtime.mjs runtime/adapters/local-skill-resolver.mjs | 0 | planned:quality/tests/P19-loader-byte-readiness.json | 机器 | P19未来执行者 |
| git rev-parse --show-toplevel | 0 | planned:quality/tests/P19-worktree-readiness.json | 机器 | P19未来执行者 |
| 人工核全部原写主最后交回后同一最终字节、完整dirty基线与实际授权 | 未核实 | planned:quality/evidence/build-code/P19/final-input-readback.md | 人 | lead指定执行者及独立读者 |
| 人工核三类型真选择/原需/原答/manifest/实际业务物及前序首判原件 | 未核实 | planned:quality/evidence/build-code/P19/source-union.md | 人 | 各原供件者，P19独立读者 |

机器两行只定位当前实际loader/resolver字节和认证worktree根，各命令正常产生非空输出；
不证明最终完整交付、真实diff或业务效果。最终全字节/diff/来源/三类业务保人判和未来受控capture，
人判在runtime保unverified；本轮仅修声明并静态核现readinessProbeArgv，不执行就绪探针或写就绪pass事实。
未来完整供件是实施开始条件，不是当前设计阻塞。
缺任一输入写具体对象、原owner、最晚对应判断前及可核恢复；其它独立面继续。

## 每个文件由谁改，先做什么？

NEW：none；MODIFY：none；DO NOT TOUCH：全部生产、方法、测试、oracle、历史与他人证据。
第一生产改动路径N/A — 本Phase只读，不修改代码或方法。
第一操作是认证保存最终输入身份和完整终态git差异，再读取现loader实际闭包。
生产读范围不能并成写范围，也不能把P1—P18写集union成P19写集。

P1—P18各原写主先交当前全件与原独立验收，P19接收后只读；P19无生产后写者。
发现回原路径writer；原writer保存修复增量，原独立测试者另存受影响面的定向复验新原件，再交新最终字节。
历史首判、其实际输入版本/判者/时点及原失败保持不可变，汇合同时引用原首判与本次效果补件，不能称“更新首判”。
只复验变化涉及的装配/业务接缝，不能因旧局部绿免掉必要最终变更复验。
不checkout覆盖、不改最初已dirty的问题陈述模板、不回写历史/账本/旧失败。

### 最终字节怎样进入真实装载？

1. 记录完整任务起点、终态HEAD/tree、untracked和dirty全差异、逐实际输入文件身份与字节。
   git diff --name-only只供定位；独立者还读真实hunk、未跟踪内容和实际caller。
2. 取正式交付的最终release根及原装配回执，沿validateRelease、validateSkillBundleRelease核全件。
   若原交付尚未装配，执行者仅在现授权的隔离输出根调用既有buildRelease；这是验收装配，不是部署。
   输出目录必须绝对、空且已核归本作业；只回收本进程已登记scratch，原交付物/原件不清理。
3. 在release的skill-bundle根调用现resolveStageSkillPackages读取四阶段实际deps与payload，
   并从现runner/外层support解析真实公共材料入口；不修改任何生产目录。
   逐项对回原catalog/deps/bundle/manifest与复制变换。bundle destination→path既有归一化单列，
   其它方法/脚本必须与本次最后交回源字节相同；源变动即本批失效并定向重取。
4. 对新spec-maker/spec-task、通用索引、现十一份方法、真实模板/脚本和全部直接caller读实质正文。
   规则导航逐个追到现唯一权威，办事入口/模板/脚本仍直接可用；登记行不是可执行供件。
5. 在副本移走一个真实被声明的payload文件，以同一loader命令拒绝；恢复同字节后重跑。
   原正式包和原质量件保持，失败原输出保留；环境/模块setup错误不冒目标业务RED。

最低装载gate在最终skill-bundle根运行，import路径固定为认证当前loader，不读另一checkout：

~~~sh
node --input-type=module -e "import {strict as assert} from 'node:assert'; import {resolveStageSkillPackages} from '/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/runtime/stage/stage-skill-runtime.mjs'; const r=resolveStageSkillPackages({packageRoot:process.cwd(),stage:'make-decision'}); for(const name of ['spec-maker','spec-task']) assert(r.payloads.has(name),'ORACLE-ROUTE-023 missing final payload '+name); console.log([...r.payloads.keys()]);"
~~~

该命令只作装载子判据；不证明三链、实际副作用或全部AC。
loader自身版本/依赖同批记录，装配取源根与调用cwd在capture中分别写明。

### 三类业务怎样在最终字节上联合？

三类各取一个具名真实任务及原需、真人选择/原答、task manifest和已交业务物。
样本可以复用早期真输入，但本次执行必须经过最终字节及实际执行者，不能复用旧输出充当当次业务。

| 类型/生产者 | 本次最终字节实际链和接收物 | 独立读者必核 | 必须失败的受控负例 |
| --- | --- | --- | --- |
| 普通；P10/T001 | make-decision真实normal选择→normal第4/5步同spec-maker实例→完整spec增量、Phase、index→P11逐包与整体两结论→P13普通核对→原接收者按文件继续 | 普通样本资格在P19开始核验当时判：原需/真normal选择/三物/manifest/原答和P10/T001独立首判齐；复杂C08不得改标签 | 副本缺真实Phase或孤立新技能未入载荷：材料/装载明确拒认并指原owner |
| 复杂既有流程兼容；P1—P8/P13/P16/P17/P18实际对应供件 | make-decision真实complex→根流程/拆包→真实decision/spec/Phase→build-plan、build-code现声明方法→实际单元diff/测试/处置→spec-analyze复杂对象→当前交接与接手动作 | 不把复杂注入普通/规划新增两层文件审；P16/T001真实能力与P16/T002完整执行两件各自存在；接手者读实际返回最终全文并做续步 | 副本删当前声明方法正文或一条真实来源：独立读者拒认空锚/缺源，不能用首步投影或旧green遮掉 |
| 规划；P9/T002新独立任务链 | 真planning选择→原第5/9步两次确认→同task-maker作者的prd增量、全部独立tasks与覆盖→P12逐包/全套两结论→P13任务/覆盖核对→真实后续任务接手者 | P9/T002新三物与真两答为正例；另保P9/T001旧build-prd同作者/同prd实际消费结果，不拿它冒新链 | 副本移走一独立task，或用仅旧prd的历史件：任务核对报缺文件/覆盖，不能无Phase即跳过 |

两条新链与复杂既有流程回归分别保存本次原argv、cwd、执行身份/任务/方法字节、真实业务物、错误/恢复与接收原答。
授权内可再生材料写入仅去各真实业务任务允许的根，不把P19生产none解释为不能产生验收业务物。
不得伪造用户选择、替代真实确认、写旧任务或让同一人签自己业务效果。
若既有任务的确认不授权新增业务写入，先用其只读样本验证适用面；需要真实新动作回原有权者供授权，
该面保incomplete而其它面继续；P19不得自行开新权限。


### 最终共享字节触及轻档时怎样保原内部结果？

本段落实原D01“轻档不动”及AC-ROUTE-024，不新增轻档路线、Task或AC首判归属。
原答见[轻档最终裁决](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/decision-log-refs/2026-11-30-user-decision-d01-restored.md>)；原供件约定见[P1直接供件019](</Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130/quality/evidence/build-plan/phase-design/P1/2026-11-30-019-p1-to-p6-small-baseline-handoff.md>)。
P6/P7原同输入协议与[P14后写保护](P14-cost-estimates-reflection.md#后写共享方法怎样保轻档同输入结果)只供匹配原件与各自scope，不替本次final实际观察。
T001的最终兼容观察者先沿真实全diff/caller判影响，不能只看small目录或P1旧pass。
触发包括P1最后已判组之后，共享根入口/步骤与实际reader、spec-clarify/spec-specify、
spec-plan及其模板、unit-kernel，或small实际达到的spec-analyze/stage-reflection/stage-handoff
出现影响其选择/确认/材料/动作的变化；新可达caller、默认或依赖也算，不以文件在声明写集内才查。
以当前small第5步write-light-materials、第6步approve-solution及真实第8步caller为实际消费者，
实际未到达的分支保原未触发理由，不为测试造实施、发布、经验写入或新用户回复。

| 必需供件/完整组 | 原producer、接收者与需要点 | 当次使用与缺件恢复 |
| --- | --- | --- |
| 同一真实轻档任务的原需、环境/权限、真small选择/级别节、一次方案确认、原spec/单Phase/纯指针index及动作capture | P1原开发者沿已存在的019供件澄清及planned:quality/evidence/build-code/P1/small-preservation.md交各producer实际ref；P6/P7和P14提供其接收/后写效果ref；lead在实施前具名独立观察者，T001轻档判断前到齐 | 原件逐份打开，输入与原答原字节同一对象；现在无该物理业务件，不能预造input.json、拿p2合成mini/历史标签/新作者代答补齐。缺件回P1原开发者，经P6/P7接收链追原source，lead落实具名供件；只停依赖该件的结论 |
| 原行为before完整共享消费组：P1首次生产修改前实际保存的方法/入口/reader/模板/匹配依赖及原输入/结果；后写者各自before/after和已判scope | P1及各原路径writer从原版本、dirty/未跟踪原字节与capture恢复可读完整组，P6/P7/P14接力交匹配依赖；原独立观察者消费，T001回放前提供 | 原HEAD名或单SKILL哈希不足；没有真实匹配组就保具体缺件，不在生产checkout、不把P14改前组冒任务原before。基线本来失败保原错，不以坏基线签保护通过 |
| final after完整共享组：P1—P18最后交回全部相关字节、实际装载根/闭包和真实caller，含P14之后的实际变更 | 各最后writer与原装配者供；T001沿现resolver读回实际最终根，独立观察者在最后相关变更后至交回前使用 | 与本次release输入逐文件/依赖绑定；不能把P14设计已闭或其局部after冒本次最终组。期间相关变化则交新组，仅重验其实际影响 |

观察者把同一真实named-artifact输入和已有真回复交给互不见产物的两位消费者，
分别沿完整before/最终after的原small write-light-materials实际消费对应方法，
保存两套完整极简spec/单Phase/纯指针index、真实读取路径和内部动作记录。
到原approve-solution边界比较路线/选择、澄清分支、确认位置与次数、允许目标、
产物内容、预算/审查义务、下一实际动作和缺源恢复；原确认只读续步，不发新确认或代答。
实际到达第8步时按原caller条件观察复盘/交接结果；P14五组原consumer只在适用面引用实际补件，
未到达就记对应覆盖限制，不把既有命令绿替内部行为，也不强造经验/成本/交接动作。
正例要求原本成立的结果在final组仍成立；原有错误如实保，不修旧错伪造对照。
坏例仅在本次产物的隔离候选上加完整四节强制、预算必填、额外确认或独立审查要求之一，
原独立读者必须依同一真实输入和原small边界指出具体变化；不向用户真的发问或修改small。

若最新实际独立效果原件已经覆盖同一真实输入、同一完整最终组及当前读取路径，且此后没有相关变化，
可直接引用它及不受影响依据；P14的局部或设计判断、P1早期首判、最终small hash相同均不满足这个条件。
否则按上协议取得本次最终同输入效果补件；不能因三类业务成功就跳过已触发的轻档回归。
没有触发时也要保存实际diff/caller及完整组比对依据，由独立者说明为何既有结果仍适用。
记录附在既有planned:quality/evidence/build-code/P19/final-business-union.md的实际append返回原件，
回指原输入/确认/首判、before/after完整组、各消费者身份、两业务物、动作、正坏例及本次scope。
同一汇合行保P1历史首判、P6/P7/P14各局部补件和本次final效果，不能互代或把新效果冒原时点首判。
发现变化先保失败和当次完整组，回触达该路径的原writer只修其相依增量，保护其他作者字节；
原独立者以同输入另存新复验及新最终组引用，仅受影响面复核；源不足只停该面，F11安全工作继续。

## 这一 Phase 怎么验收？

以下为执行协议增量，AC正文仍以spec附录23、26为唯一权威。

### 验收 1：最终字节实际交出三类各自可用的业务结果

- **怎么验**：目标是使真实消费者使用同一最终交付；按本卡装载和三链协议，实际读取最终全件、运行现loader、完成三类型业务并接收同对象正文。首读并复用 `runtime/stage/stage-skill-runtime.mjs` 的resolveStageSkillPackages；原业务首判另取，不用本次联合替代。
- **测试数据从哪来**：各原Phase提供最后交回全件、自己的独立首判；P10/T001真normal三物资格在P19开始核验时判，P9/T002供新planning三物，complex取真实复杂原需/选择/manifest/对应业务物。最终源稳定，授权由各原有权者提供，独立判者和原写者分离。
- **怎样算通过**：独立者按本卡三链表与 `specs/delivery-quality-routing-cost-20261130/spec.md` 的AC-ROUTE-023，说明实际经过的方法及三类业务物可被真实下游使用；缺件负例拒认并正确恢复。故意在副本移走一真实被声明payload、Phase或task，必须点名拒认，恢复同字节后再实跑。根本没做：只有本卡/目录/旧局部green，没有本次final loader与三业务物——不通过。真装载/真业务/真接收；只读或纯文档机械RED替代不能免掉它们。
- **证据是哪一份**：planned: `quality/evidence/build-code/P19/final-business-union.md`、实际capture返回ref及三类型完整业务物/接收原答，逐件保argv、cwd、执行者、原输入、exit和raw。当前未执行，不预填成功。
- **谁判**：lead未来指定未参与实现的独立业务验收人；读原需、当前业务全文、当次loader/capture与接收原答，原答和实际署名保存到上述计划原件；只列名或摘要不算判。
- **什么条件停手**：装配/业务断链或最终字节/真实类型/授权缺失，只停依赖该件的链，回原writer/提供者；保原失败，修后取新字节，由原独立者定向复验。其它安全面继续。

### 验收 2：全源原首判汇合，真实终态差异没有越出平台边界

- **怎么验**：目标是保每条原需/AC自己的独立判词与未证面；沿 `specs/delivery-quality-routing-cost-20261130/spec.md` 的真实追踪逐下表打开原题原答、原包终案、原业务物和首次独立验收原件，另读全任务真实diff、untracked/dirty及实际caller，不能只按声明写集筛文件。
- **测试数据从哪来**：各原Phase独立判者提供其判定时真实输入/版本/原答/范围；任务一提供最终字节与三链原件；当前变化涉及的原owner交必要复验原件。原Source及真用户答仍是期望来源，哈希不能替语义。
- **怎样算通过**：独立者按 `specs/delivery-quality-routing-cost-20261130/spec.md` 的AC-ROUTE-026和完整26原需/26AC原件表，保全部原判词/未证面，逐实际hunk/caller说明七类入口、历史、权限、账本与延期边界。故意在汇合副本删P9/T001、P16/T001、P16/T002任一结果或一原首判，独立者必须点名缺面；平台副本含未声明新public节点/第二账本必须指出R-008冲突。根本没做：只给26行pass/文件名，没有打开原件和完整真实diff——不通过。真实逐源语义与全diff/caller读回，不新建平台变异程序。
- **证据是哪一份**：planned: `quality/evidence/build-code/P19/source-union.md` 和 `quality/evidence/build-code/P19/platform-boundary.json`（沿既有acceptance-evidence.v1），含实际独立原答/发现/处置/限制及全部原件ref；当前未执行，不把计划路径冒原件。
- **谁判**：lead未来指定未参与实现的独立最终边界读者；由该读者逐源和实际diff/caller裁决，执行者不得自签。原业务首次判定仍是P1—P18原独立者，P19不补签。
- **什么条件停手**：来源缺失回原供件者，原业务未判回原Phase作者及首判者，边界冲突回实际writer/原有权者；只停具体裁决，保原失败/unknown/延期/未取得在分母，不扩大P19写集或修改原oracle，其它安全工作继续。

## 全部原需和沿途首次独立验收怎样汇合？

逐需求追踪沿[规格实际追踪表](../spec.md#需求到阶段追踪)，不是将AC数量当需求数量。
R-001→FR001，R-002→FR002，R-003→FR003，R-004→FR004，R-005→FR005，
R-006→FR006，R-007→FR007，R-008→FR008，R-009→FR009；
N-000至N-016分别→FR010至FR026；所有FR完整前缀为FR-ROUTE-。
每条原需实际展开其追踪表所有AC和Task，不用一条代表多条、也不重编号。
N-010/N-013/N-014跨方法，必须逐技能保两侧匹配全文、完整业务物和独立比较，
不能合并成“已中文/指针齐”。原十三概念按p11/design483—500逐项原义到当前alias，
51规则指针与20实物入口不互相替换；P3四消费者须同批实跑，不只列四名字。
N-009用945模型提案→952真人引用接受，保题面“五条/实际六段”；十条正文回原方法28—93，
不能说用户逐字确认了十条。草图四空/错引用仍逐实际来源核义务与原维护者，待办不冒已修。

下表中的首判原件都由原Phase独立判者在自身交付时产生；P19不分配其首次职责。
每行实际收：原Source/FR/AC、原判据、原业务物、首判者/时点/原答、实际版本、负例、范围/未证，
另写最终字节变化是否触及、必要定向复验及修复owner。当前全部为未来输入，未冒已通过。

| AC完整编号 | 首判原负责者/Task | 本次不得丢的原结果 |
| --- | --- | --- |
| AC-ROUTE-001 | P1/T001 | 真四档选择驱动相应首动作、未选不默认、普通合法继续 |
| AC-ROUTE-002 | P2/T001 | 第0确认先于后续0—9，三型拆法与翻译真反例 |
| AC-ROUTE-003 | P3/T001 | R6/R9/R10—R12同义、四入口同版、四真实consumer及指纹退役 |
| AC-ROUTE-004 | P4/T001 | 完整包收敛实际日志十项与有效审查原件 |
| AC-ROUTE-005 | P5/T001 | 真未定轴、同题真答与原owner真实续步 |
| AC-ROUTE-006 | P6/T001 | 唯一spec标准、完整spec与WR001/Q01—Q13原义 |
| AC-ROUTE-007 | P7/T001 | 唯一Phase写法、完整卡/index与独立回读 |
| AC-ROUTE-008 | P8/T001 | 旧/新/缺项材料五接缝实际输出，第二趟未激活 |
| AC-ROUTE-009 | P9/T001 | 旧build-prd同作者/同prd实际消费新任务标准 |
| AC-ROUTE-010 | P9/T002 | 新规划prd/独立tasks/覆盖与两真实确认 |
| AC-ROUTE-011 | P10/T001 | 真normal逐包完整spec/Phase/index及同实例producer |
| AC-ROUTE-012 | P11/T001、P11/T002 | 普通逐包四件与整体五件分开，独立业务对象 |
| AC-ROUTE-013 | P12/T001 | 新planning真实三物两层审，不混detail/分节 |
| AC-ROUTE-014 | P13/T001 | 三类型真实材料及正确核对对象/判词/报告消费者 |
| AC-ROUTE-015 | P14/T001 | 真账、可比重复两头、归因/未取得限制 |
| AC-ROUTE-016 | P14/T003 | 最终完整复盘三模式、两完整隔离输出与独立结果 |
| AC-ROUTE-017 | P15/T001 | 四类原失败及正确接手者/继续点，不凭时长叫停 |
| AC-ROUTE-018 | P15/T002 | 同一真实作业事件、唯一写主、错作业/迟到覆写负例 |
| AC-ROUTE-019 | P16/T001 | 真实preflight业务副作用、缺件停扩与真实接收 |
| AC-ROUTE-020 | P16/T002 | 完整run-phase真消费；两合同九逻辑读位原义保全 |
| AC-ROUTE-021 | P17/T001 | 当次真交接路径/完整字节、原七状态与13块、独立续步 |
| AC-ROUTE-022 | P18/T001 | 完整方法两完整日志/source map、原题原答与缺源恢复 |
| AC-ROUTE-023 | P19/T001 | 本次最终全字节装载、三类型完整业务与独立接收 |
| AC-ROUTE-024 | P1/T001原首判 | 原small字节与同输入行为；T001另保触发后的完整最终组效果补件，不以P1或P14旧结果代最终兼容 |
| AC-ROUTE-025 | P14/T002 | parsePhaseBudget/evaluateStageCost等真估算consumer，必要复验不被去重 |
| AC-ROUTE-026 | P19/T002 | 完整终态diff/实际caller/原需判平台边界 |

26条按runtime/evidence/acceptance-evidence-validator.mjs现八档逐项记；非pass具体列原因。
原independent pass仅保它覆盖的版本/对象，改后有影响须原owner复验；证据身份相等不替语义。
每份报告保其原ref、自身字节身份、真实判者/时点、输入版本、对象与scope、原判词/失败，
修后效果报告另存新的实际append ref并回指原报告、原发现、变化hunk/影响面和当前完整组。
若当时根本没有所属Phase独立判定，历史仍记“当时未判/原件未取得”；
这不禁止原负责者恢复真实供件、修复后组织实际首次独立验收并如实记录新的身份/版本/时点。
新结果可支持当前scope，不能倒写“原时点已过”；P19只收原负责者交回的新事实，不自己补签。
优先由原独立测试者定向复验；若其不可达，原负责者/lead具名安排未参与实现的独立替代者，
保更替原因与实际身份，不伪称同一人/会话；只判受影响范围，不强迫无关全卡重审。

未取得原件保incomplete或unavailable及具名恢复，不能总体exit0吞掉它。

## 验收 Phase 才能做的检查

1. 入口：逐P1—P18核实际Done、当前写集交回和原首判，不以卡写着Done冒事实。
2. 数据就绪为上述真实三类业务/source map/最终交付全件；环境为现Node/依赖与实际授权。
3. 自动/对外边界按真实diff与caller判断。若有自动触发或外发，沿原backend-testing四段分别取
   输入生产/实际处理/发布动作/原使用方接收读回，发送自记不得代接收；缺段保未证。
   若不适用，独立者指出未改触发入口与未增加外发/自动调用的实际hunk/caller依据，不写裸N/A。
4. 每AC一条档位与真实证据；命令/参数、cwd/执行身份、exit、raw、现机器报告五事实各留一处。
5. 本Phase不量长期性能或新指标；功能/方法改善沿各原首判完整比较，不凭计数、耗时、KB或总exit裁质量。
6. 复验者与修复者上下文分离；F2P/P2P按实际受影响case列，不做无新事实全量重跑。
7. 不新增/删弱验收或冻结oracle；真实需要改方向/判据回原有权者，不以accepted_risk消冲突。
8. 失败→分诊→原writer修复→原独立者定向复验→取新字节→P19受影响接缝复核；原失败不可覆。
9. 原spec/覆盖/facts/修复记录由现各唯一writer走已授权原入口回写；P19不直接写共享材料或成本账。
10. 最终报告分别披露评估/限制、偏差、未充分测试面、未解事件、残留风险、签核对象；不补任务八发布启用结论。
11. 同任务质量缺失不构造许可证；显式通过元素必须存在，不能把“没看到失败”当pass。

## 每张任务卡怎么写？

### 任务 1：从最终交付全件取得三类实际可用结果

为什么做：各局部首判无法发现装配遗漏和最终跨包业务断链。
交付什么：同一最终字节的实际装载、三类当次完整业务物及独立接收判词。
不做什么：不写生产、首判补签、部署或新验收平台。
前置：P1—P18各最终全件和自身独立首判、真实三类输入与明确授权。
怎么做：首读resolveStageSkillPackages与真实release；先保输入/diff，再按本卡装载与三链协议实际执行。
怎么验收：本卡验收一；loader正/缺件/恢复与三业务正文分别由独立者判。
证据：现capture返回的真实五事实及业务物/接收原答，不用planned路径充原件。
下游（含何时停）：交任务二及原总验收者；缺件停对应链回原提供者，其它安全面继续。

**校验器用，人可跳过**

- **任务编号**：T001
- **来源 / FR / AC**：R-008、N-001、N-002、N-008；父PRD任务七与日志包4/5/6/12最终决定；FR-ROUTE-008、FR-ROUTE-011、FR-ROUTE-012、FR-ROUTE-018；AC-ROUTE-023。最终真实装载与三类型完整业务，沿途首判不可代。
- **输入**：P1—P18真实最终交回与首判原件；P10/T001真normal三物资格在P19核验时判，P9/T002新planning三物和P9/T001旧同稿分开；真实complex匹配材料；各原供件者在对应执行前提供完整原需/原答/选择/manifest/授权，独立接收者由lead实施前指定。
- **文件 / 符号**：none；只读、无生产修改；symbol: resolveStageSkillPackages；首读runtime/stage/stage-skill-runtime.mjs的resolveStageSkillPackages、runtime/distribution/skill-bundle-release.mjs的resolvePortableStageFiles及tools/cli/build-release.mjs的validateRelease，实际最终全件/三业务对象。
- **动作**：只读全部生产与原件，不修改生产代码或方法；认证保存输入身份/全diff，以现release与resolver装载实际最终根；按本卡三链取得真产物/接收原答，在独立副本移走真实声明payload并恢复；故障回原writer。
- **输出 / 失败**：最终载荷和三类型各自可用结果/独立接收；孤立目录、旧不同字节、C08冒normal、P9/T001冒P9/T002、缺供件仍通过均拒。临时副本只回收同进程登记scratch，原失败和交付物保持。
- **边界 / 禁止改动**：生产/技能/测试/oracle、原任务/pre/archive/历史、他人dirty问题陈述模板、账本/facts/index/spec一律只读；不加public入口、部署、provider或权限；验收业务物仅写其已授权实际任务根。
- **依赖**：P1、P2、P3、P4、P5、P6、P7、P8、P9、P10、P11、P12、P13、P14、P15、P16、P17、P18
- **测试层级 / 技能**：主技能backend-testing；现真实装载、CLI材料业务、三链效果与独立接收；无UI/数据库/新网络服务，不造截图或压测。
- **场景 / 夹具或服务**：实际最终release及真实normal/complex/planning完整输入；负例为自有副本缺被声明payload/Phase/task/原来源。仅现临时owner安全finally回收，不删活作业、换inode或符号链接，不覆盖正式源。
- **RED/GREEN 门禁命令**：node --input-type=module -e "import {strict as assert} from 'node:assert'; import {resolveStageSkillPackages} from '/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/runtime/stage/stage-skill-runtime.mjs'; const r=resolveStageSkillPackages({packageRoot:process.cwd(),stage:'make-decision'}); for(const name of ['spec-maker','spec-task']) assert(r.payloads.has(name),'ORACLE-ROUTE-023 missing final payload '+name); console.log([...r.payloads.keys()]);"
- **预期退出码**：RED nonzero; GREEN 0；cwd为实际最终skill-bundle根。RED是受控缺失的真实声明payload被拒，非setup/import错误；本Phase无产品实现前后，不回退生产造红；机械通过不代三链效果，当前未执行。
- **RED 目标失败**：ORACLE-ROUTE-023；同loader断言/拒绝不能在缺最终必需payload时返回有效装载；真实缺件错误必须指被移走供件；缺Node/依赖只记环境失败。
- **GREEN 判定器**：ORACLE-ROUTE-023；独立者按本卡验收一取得最终装载/三业务/真实接收及缺件恢复，明确拒孤立目录和旧green；gate只判装载子面。
- **证据**：planned:quality/evidence/build-code/P19/final-business-union.md及各真实capture返回ref、实际业务物和接收原答；当前未执行，具体路径以原producer返回为准，不改冻结测试。
- **覆盖上限**：只判这批最终字节/样本/授权内业务，不证明任意任务、外部宿主正式启用、长期性能或前序缺失的首次独立验收。
- **停止 / 恢复**：最终字节不稳定、类型/授权/业务物缺失停其面回原供件者；断链回原writer/原测试者，重新交回当前全件后仅复验受影响接缝。不可重试非法输入零重试，其他安全工作继续。
- **完成**：前置（不作完成条件）：真实loader/capture与就绪结构可读；完成条件（只写效果）：AC-ROUTE-023三类型当次真实结果可被独立接收者使用，缺件被拒且恢复有原件；未观察面incomplete，不用总exit0签全部。

### 任务 2：逐源汇合原首判并裁决真实终态平台边界

为什么做：末段业务成功仍可能掩盖原需求漏验、未经证明的质量或未声明控制面。
交付什么：逐26原需/26AC保原判词/限制，独立者按真实全diff及caller给平台边界判词。
不做什么：不补前序首判，不修改原报告/原oracle/历史，不写新账本或质量许可证。
前置：任务一的最终字节与三链原件；全部前序自己的首次独立判词和当前受影响复验。
怎么做：首读spec真实追踪及原Source；逐原件正文读回，逐hunk追实际caller，具名保缺口。
怎么验收：本卡验收二；删一首判或遮P16两结果/规划旧新任一原件必须被独立者拒认。
证据：真实逐源汇合与AC26独立判词；证据完整性用现acceptance-evidence.v1，不建新schema。
下游（含何时停）：原整任务验收者；缺源回原owner，质量缺失不能冒完成，安全工作继续。

**校验器用，人可跳过**

- **任务编号**：T002
- **来源 / FR / AC**：R-008；父PRD任务七1082—1084与全部26条当前原需；FR-ROUTE-008；AC-ROUTE-026。逐全源保原首判，完整终态diff及caller未长另一平台。
- **输入**：T001最终字节与三链原件；P1—P18各原业务产物、首次独立判词/原题原答/范围及受影响复验；各原独立者在逐源裁决前供；完整任务diff含未声明文件由执行者取，独立边界读者实施前由lead指定。
- **文件 / 符号**：none；只读、无生产修改；首读spec.md需求到阶段追踪、真实git全diff/caller与runtime/evidence/acceptance-evidence-validator.mjs的validateAcceptanceEvidence；N/A — 语义判断不修改代码。
- **动作**：只读原材料/生产，不修改代码或方法；逐26原需展开所有真实AC/原Task，打开原产物和首判全文；保独立性/版本/限制，另从完整diff/caller判AC26；原缺件回原owner；认证追加本次原件并验证其真实ref字节。
- **输出 / 失败**：逐源原判词和最终AC26独立结论；缺首判、同形错答、只列路径、只看声明写集或以T001补前序均拒；原报告失败不可改，不发布“全部pass”遮缺口。
- **边界 / 禁止改动**：全部生产/技能/测试/冻结oracle/历史/pre/他人dirty/账本/spec/index/facts只读；不新增collector/schema/调度器/质量许可证，不替父任务八签发布启用。
- **依赖**：T001
- **测试层级 / 技能**：主技能backend-testing；原件完整性、独立语义逐源与真实diff/caller；无新运行行为、UI/数据库/新服务不适用。
- **场景 / 夹具或服务**：真实全部原需/AC与当前首判原件；受控汇合副本删一个首判、P9/T001、P9/T002或P16/T001、P16/T002任一结果必须被独立者点名；仅原件摘要或错误digest的副本由下列同命令拒绝，不触正式原件。
- **RED/GREEN 门禁命令**：node --input-type=module -e "import {strict as assert} from 'node:assert'; import {readFileSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {openTask} from '/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/runtime/task/task-handle.mjs'; import {validateAcceptanceEvidence} from '/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130/runtime/evidence/acceptance-evidence-validator.mjs'; const t=openTask('/Users/Hugh/Hugh/Knowledge/Projects/workflowhub/tasks/delivery-quality-routing-cost-20261130',{projectName:'workflowhub',taskId:'delivery-quality-routing-cost-20261130'}); const ref=readFileSync('original-ref.txt','utf8').trim(); assert(ref.startsWith('quality/evidence/build-code/P19/'),'ORACLE-ROUTE-026 wrong record scope'); const bytes=readFileSync('platform-boundary.json','utf8'); assert.equal(bytes,t.readRecord(ref),'ORACLE-ROUTE-026 report differs from independent original'); const r=validateAcceptanceEvidence(JSON.parse(bytes)); assert.equal(r.acceptance_criterion_id,'AC-ROUTE-026','ORACLE-ROUTE-026 wrong object'); assert.equal(r.result,'pass','ORACLE-ROUTE-026 independent verdict not pass'); for(const e of r.refs) assert.equal(createHash('sha256').update(t.readRecordBytes(e.ref)).digest('hex'),e.sha256,'ORACLE-ROUTE-026 original bytes mismatch');"
- **预期退出码**：RED nonzero; GREEN 0；cwd为本作业受控scratch。每次独立判词无论fail/incomplete/pass均经现appendRecord保存新的不可变JSON，保全部旧失败，不使用固定canonical报告。将本次实际返回ref转为taskRoot相对ref填scratch的original-ref.txt，并复制该原件为platform-boundary.json；正例同字节，负例只改scratch报告对象/结果/声明摘要，同argv拒异于本次原件，恢复同字节再核。修后新判词取得新ref及新最终字节，重新填同一可再生scratch输入。scratch选择不是新进度权威；GREEN仅证本次所选原件及refs完整性，语义/当前版本/全分母另由独立读者判；缺文件/setup不是目标RED，当前未执行。
- **RED 目标失败**：ORACLE-ROUTE-026；断言scratch报告异于真实独立原件、错误对象、非pass或真实ref字节不匹配不能作为AC26有效原件；受控负例先触报告差异断言，非声称已走后续断言。缺原首判/另一子结果的语义拒认按本卡验收二独立观察，不假称命令能自动识别所有漏项。
- **GREEN 判定器**：ORACLE-ROUTE-026；独立者依原Source和实际完整diff/caller判边界，逐26原需/26AC原件完整且每未证面保原状态；命令0只证已报独立结果及ref完整性，不代语义通过。
- **证据**：planned:quality/evidence/build-code/P19/source-union.md、planned:quality/evidence/build-code/P19/platform-boundary.json与原capture返回ref；独立判者实际署名/输入/原答/发现及处置，尚未执行不预填pass。
- **覆盖上限**：不把来源身份/摘要当业务效果，不补前序首判，不证明未跑的未来使用或正式部署；草图四处配套未闭不能靠原owner待办称已修。
- **停止 / 恢复**：原判缺失回原Phase作者/原独立判者，原源缺失回材料owner，边界冲突回原writer/有权者；只停对应裁决，保失败，修后新原件和最终字节定向复核。
- **完成**：前置（不作完成条件）：机器报告与ref校验可读；完成条件（只写效果）：AC-ROUTE-026有真实独立终态边界判词，全部26原需/26AC首判链和未证面可追，缺任一不得总体通过；非pass保原因/原owner/恢复，不由本writer签质量。

## 派发预算与验收成本

设计由phase-p19-author一份父上下文完成，卡/index可读后自派一次同源独立冷读/对抗，
同一审查实例另存首卡回读原答；作者改有效finding，原审者只定向复核，不新开正常审查轮次。
异源仅沿已授权且真实可用来源一次；provider未到模型只记unavailable，不改宿主或操作个人页面。
执行期一个只读联合操作者，独立业务/边界判者与原实现作者分离，重活可按互斥业务根并行，
共享写入与同一实例交原唯一操作者串行；只读源可并行，等待按真实事件。
成本统一为活动分钟估算，分清首次独立判读、执行准备/回放与实际阶段窗口，不改Appendix A。
acceptance_cost_total=50 active_min
phase_budget={soft_min:470,hard_min:890,source:estimate}

| 对象 | 设计估算及分母 | 原源/消费及不证明的范围 |
| --- | --- | --- |
| T001首次独立判读 | 30 active_min；仅AC-ROUTE-023本次判读 | 沿Appendix A原估算，不含生产装配/执行准备或沿途原首判 |
| T002首次独立判读 | 20 active_min；仅AC-ROUTE-026本次判读 | 沿Appendix A原估算；两项50是此字段合计，不是整阶段实耗 |
| 装载、两新链/复杂兼容/已触发轻档回放、接收与效果补件准备 | 240—480 active_min；本卡T001执行观察工作估算 | 原4—8小时按60换算并显式包含终态轻档保护；不以估算替回放或虚称实际场景数 |
| 逐源原件汇合、真实全diff/caller与恢复资料准备 | 180—360 active_min；本卡T002准备工作估算 | 原3—6小时按60换算；缺件/新发现的额外修复复验另按真实变化更新估算并保旧原件 |

phase_budget下沿=240+180+50=470，上沿=480+360+50=890活动分钟，含上述两项首判估算，
不是再与50重复相加；沿途原Phase已有首判/补件的实际工作不得在跨Phase组内重复归因。
现parsePhaseBudget读取两个数值字段与active_min，未来计划采用者按此复算安排；
soft_min/hard_min为现字段名的估算区间，不因字段名新增暂停、预算许可或执行硬门。
execution_budget保持可选；本卡不调用成本分支决定派发，不写/重置本stage账。
真实stageCost由Root在真实stage结束时采同一窗口一次，保原账/范围/来源、active与外部等待及未报告，
重叠并行按实际组分母去重；本估算不能推实耗、等待归因或“节省了多少”。
只有原输入/范围可比、有效质量等价且同真实窗口有两头原读数，才可对具体重复动作作条件性比较；
输入变化、必要复验和独立判读不作为可删重复，无可比两头就不宣称因果节省。


## 下一消费者拿什么继续？

原整任务验收者取得本次最终字节身份、装载五事实、三类型完整业务物和实际接收原答，
以及逐原需/AC保真的首判原件、最终独立边界判词/发现/处置和所有未证面。
本卡计划证据文件名只标用途；实施以现appendRecord/captureCommand实际返回ref逐次保存，
每次修后判词仍新存，不覆盖旧失败或复用固定原件名；消费者接本次真实ref，不猜日期序号。
本卡不签root阶段完成，不代反思/成本/正式交接，也不补父任务八发布启用结论。
发现具体缺面交各原writer/首判者恢复，不把整个责任留给下一位猜。

## 机器字段（校验器用，人可跳过）

- **全局规格**：`spec.md#实现设计全局权威`
- **写入集**：`phases/index.md#execution-index`；sha256=140bedbf9c3f6d56a9846d2ba7088798683f4da0c248231336e6a05679e4fdfe
- **依赖**：P1、P2、P3、P4、P5、P6、P7、P8、P9、P10、P11、P12、P13、P14、P15、P16、P17、P18
- **消费者**：原整任务验收者与阶段收口者、后续真实任务接手者
- **gate_cmd**：node tools/cli/check-phase-acceptance.mjs --phase=specs/delivery-quality-routing-cost-20261130/phases/P19-final-byte-and-business-union.md
- **oracle**：ORACLE-ROUTE-023、ORACLE-ROUTE-026
- **evidence_path**：planned: `quality/evidence/build-code/P19/final-business-union.md`
- **STOP**：只停缺当前最终字节、真实类型/授权、业务物、原首判或原Source的具体面，回原writer/独立判者/供件者恢复；质量缺失不冒完成，安全工作继续。
- **覆盖 AC**：AC-ROUTE-001、AC-ROUTE-002、AC-ROUTE-003、AC-ROUTE-004、AC-ROUTE-005、AC-ROUTE-006、AC-ROUTE-007、AC-ROUTE-008、AC-ROUTE-009、AC-ROUTE-010、AC-ROUTE-011、AC-ROUTE-012、AC-ROUTE-013、AC-ROUTE-014、AC-ROUTE-015、AC-ROUTE-016、AC-ROUTE-017、AC-ROUTE-018、AC-ROUTE-019、AC-ROUTE-020、AC-ROUTE-021、AC-ROUTE-022、AC-ROUTE-023、AC-ROUTE-024、AC-ROUTE-025、AC-ROUTE-026
- **Done**：前置（不作完成条件）：结构/就绪/原件完整性命令有真实输出。完成条件（只写效果）：验收一对应AC-ROUTE-023=incomplete，未来独立者按最终字节三业务/接收协议判；验收二对应AC-ROUTE-026=incomplete，未来独立者读全diff/caller及逐源汇合判；其余AC-ROUTE-001至022、024、025当前均incomplete，未来逐上表原首判/当前受影响复验回读，P19不代首次判断。全部26逐项档位/真实ref保分母，非pass给原因/owner/恢复；无产品执行原件，不宣称任何通过。
