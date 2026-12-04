# 19 卡假绿门禁扫描 — 实测记录（只读，未改任何卡）

- 工作树：`/Users/Hugh/Hugh/Project/workflowhub-delivery-quality-routing-cost-20261130`
- Node：v24.14.0；vitest 2.1.9（runner 取兄弟主检出 `../workflowhub/node_modules/vitest/vitest.mjs`）
- 卡片快照：2026-12-02T09:58:28+08:00，19 个 `P*.md` sha256 两轮一致
- 口径：每条命令用 `cmd > log 2>&1; echo EXIT=$?` 立即取真退出码，不经管道

## 一、机制复现（三条全部确认）

| 探针 | 命令 | 真退出码 | 读数 |
| --- | --- | --- | --- |
| A | `node --test -t "ZZZ-NO-SUCH" tests/contract/prd-task-section-consumption.test.mjs` | **9** | `node: bad option: -t`，0 条测试 |
| A' | 同上加 `\| head` | **0** | 退出码被管道吞；`set -o pipefail` 下才回到 9 |
| B | `node --test --test-name-pattern "ZZZ-NO-SUCH-NAME-XYZ" <同一文件>` | **0** | `tests 1 / pass 1 / fail 0`，`✔ tests/contract/....test.mjs` 是**文件级**行 |
| C | `node --test tests/contract/prd-task-section-consumption.test.mjs` | 0 | `tests 7 / pass 7` |
| D | `vitest run tests/contract/spec-analyze-classes.test.mjs -t 'ZZZ-NO-SUCH-XYZ'` | **0** | `16 skipped`，0 passed（至少没有 pass 假象） |
| E | `node --test --test-name-pattern='ZZZ-NOPE' tests/contract/p4-unit-roles.test.mjs` | **0** | `tests 1 / pass 1`，`✔` 指向文件路径，**不是**用例名 |

**关键补充一个反直觉事实**：`node --test` 的零命中也报 `tests 1`，与单条真命中报的 `tests 1` 数值完全相同。所以「断言 tests == N」这种朴素做法对 `node --test` **无效**（实测：want=1 got=1，零命中照样通过）。必须断言输出里出现具名 `✔ <用例名>` 行。

## 二、门禁总量

19 卡共 **82 个门禁字段**（`RED/GREEN 门禁命令` + `gate_cmd`），其中 **27 个带过滤参数**，分布在 **11 张卡**。

用户说的「5 张卡 12 处 `--test-name-pattern`」核对结果：字符串出现 12 次，但**只有 3 处是活门禁**（P3:715、P7:839、P10:667）。P9 的 2 处是「本卡不用它」的说明，P8 的 1 处同理，P10 其余 4 处是表格与纪律段。

## 三、逐条实测与分类

### 真绿（跑了目标断言，数量对得上，exit 0）— 18 条

| 门禁 | 命令（滤名） | 真退出码 | 实跑 / 总数 | 目标是否真跑 |
| --- | --- | --- | --- | --- |
| P1:468 | `vitest … make-decision-flows -t "entry order uses only entry facts"` | 0 | 1 passed / 29 skipped (30) | 是，`entry order uses only entry facts, shows recommendation with first question and explicit choice` |
| P1:561 | `-t "every numbered step has a result and a next-step condition"` | 0 | 3 passed / 27 skipped | 是，small/normal/planning 三条 |
| P3:715 | `node --test --test-name-pattern=同节两路 prd-sectional-review` | 0 | tests 1 / pass 1 | 是，文件里该名字只 1 条（`:344`）；其余 5 条 `同节两路` 是注释 |
| P5:482 | `-t 'ORACLE-N11-FIVE-CATEGORIES\|ORACLE-N11-PLAIN-LANGUAGE'` | 0 | 18 passed / 5 skipped (23) | 是，两组 describe 全选中 |
| P5:556 | 同上 | 0 | 18 passed / 5 skipped | 是 |
| P5:751 | 同上（gate_cmd） | 0 | 18 passed / 5 skipped | 是 |
| P7:839 | `--test-name-pattern='ORACLE-PLAN-FIRST 首卡方法'` | 0 | tests 1 / pass 1 | 是，`:208` 那一条 |
| P8:931 | `--test-skip-pattern='公开首卡\|改坏必红'` | 0 | tests 8 / pass 8 | 是，8 条真跑；skip 式错法只会让更多用例跑→变红，方向安全 |
| P10:667 | `--test-name-pattern='B5 根步骤表'` | 0 | tests 1 / pass 1 | 是 |
| P11:594 | `-t 'normal: plan review'` | 0 | 1 passed / 29 skipped | 是 |
| P11:687 | `-t 'normal: every numbered step'` | 0 | 1 passed / 29 skipped | 是 |
| P11:783 | 同上 | 0 | 1 passed / 29 skipped | 是 |
| P11:1077 | `-t 'normal: plan review'`（gate_cmd） | 0 | 1 passed / 29 skipped | 是 |
| P13:444 | `-t 'analyze and step eleven\|all six original\|step eleven selects'` | 0 | 3 passed / 13 skipped (16) | 是，三条具名 case |
| P13:517 | 同上 | 0 | 3 passed / 13 skipped | 是 |
| P13:727 | 同上（gate_cmd） | 0 | 3 passed / 13 skipped | 是 |
| P14:648 | `-t ORACLE-P2-COST` | 0 | 8 passed / 85 skipped (93) | 是，`describe('ORACLE-P2-COST')` 全部 |
| P15:530 | `-t 'consumes the four dispatch elements…'` | 0 | 1 passed / 44 skipped (45) | 是 |

### 假绿（空匹配：零命中却 exit 0）— 5 条，全在 P8

`ORACLE-READER-COMPAT` 这个标签**在整个仓库里 0 命中**（除 P8 卡片自身文字外，`tests/`、`runtime/`、`core/`、`scripts/` 全无）。

| 门禁 | 命令 | 真退出码 | 实跑 / 总数 | 判定 |
| --- | --- | --- | --- | --- |
| P8:676 | `<本任务自己那几份契约测试> -t ORACLE-READER-COMPAT`（按其下文取 final-chain-runner + decision-evidence-consumption） | **0** | **409 skipped / 0 passed** | 空匹配 |
| P8:742 | `decision-evidence-consumption -t ORACLE-READER-COMPAT` | **0** | **129 skipped / 0 passed** | 空匹配 |
| P8:802 | `status-derivation -t ORACLE-READER-COMPAT` | **0** | **216 skipped / 0 passed** | 空匹配 |
| P8:861 | `check-stage-steps -t ORACLE-READER-COMPAT` | **0** | **228 skipped / 0 passed** | 空匹配 |
| P8:1188 | 四文件合并 `-t ORACLE-READER-COMPAT`（gate_cmd） | **0** | **853 skipped / 0 passed** | 空匹配（280+129+216+228=853） |

P8 卡自己写了「853 skipped / exit 0，标签未落地前这条命令不证明任何通过」——披露诚实，但**门禁本身恒过**，T001–T004 四条的 ORACLE-ROUTE-008 目标断言从未执行过。

### 假绿（参数失效 / 根本跑不起来）— 1 条

| 门禁 | 命令 | 真退出码 | 读数 |
| --- | --- | --- | --- |
| P16:648 | `pnpm exec vitest run tests/contract/ui-stage-build-code.test.mjs -t '第 6 步按 1440×900 与 390×844…偏差$'` | **254** | `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL Command "vitest" not found` |

本树 `node_modules` 只有 `.vite`、`.vite-temp`、`.vitest-cache` 三个缓存目录，无 vitest；`pnpm exec vitest` 直接 254。P16 卡已披露该缺口。**绕过 runner 用兄弟主检出实跑该过滤式：1 passed / 17 skipped，整文件 6 failed / 12 passed。**

### 第三条：门禁跑得动、目标也真跑，但实际是红，卡片却写「客观检查预期 0」 — 3 条

| 门禁 | 命令 | 真退出码 | 实跑读数 | 问题 |
| --- | --- | --- | --- | --- |
| P15:441 | `auto-recovery -t '^(?!.*retains the existing neighboring contract words).*'` | **1** | **13 failed / 5 passed / 1 skipped (19)** | 13 条 `ORACLE-AUTO-RECOVERY` 全红：`one three-column table with four categories required`。卡写「客观检查预期 0」 |
| P15:676 | 同上（gate_cmd） | **1** | 13 failed / 5 passed | 同上，与 441 是同一条命令 |
| P3:857 | `convergence-defaults + decision-evidence-consumption -t "ORACLE-CONVERGENCE-VERSION\|ORACLE-P3-ROLE-SOURCES"` | **1** | **6 failed / 15 passed / 113 skipped (134)** | 5 条是 `convergence-defaults` 的 fixture ENOENT（`specs/delivery-quality-foundation-20261122/spec.md` 不存在＝setup 失败，按卡自己的规矩不算目标 RED）；1 条是真的目标红：`rejects role originals that reviewed different card bytes` |

## 四、特别要核的三项

### P9 自己修好了？—— 是，核实通过

| 命令 | 真退出码 | 读数 |
| --- | --- | --- |
| `node --test tests/contract/prd-task-section-consumption.test.mjs` | **0** | `tests 7 / pass 7 / fail 0` |
| `node ../workflowhub/node_modules/vitest/vitest.mjs run tests/e2e/stage-runtime-five-stage-e2e.test.mjs` | **0** | `Tests 13 passed (13)` |

P9 的 5 个门禁字段**零过滤**。P9 卡还自己写下了 `-t` 报 `bad option` 退 9、`--test-name-pattern ORACLE-ROUTE-010` 零命中退 0 两条实测——与我的复现一致。P9 是 19 卡里唯一完全没用过滤式的。

### P10 的 ORACLE-ROUTE-011 旧账 —— 旧读数可复现，新卡确实改了

| 旧命令 | 真退出码 | 读数 | 复现 |
| --- | --- | --- | --- |
| `review-materials-contract -t 'ORACLE-ROUTE-011\|unit card and unit section material contracts\|sends each unit identity\|accepts the four unit identities'` | 0 | **8 passed / 46 skipped (54)** | 与 P10 自述完全一致，`ORACLE-ROUTE-011` 自身零命中 |
| `stage-runtime-five-stage-e2e -t ORACLE-ROUTE-011` | 0 | **13 skipped / 0 passed** | 与自述一致 |

新卡（2026-12-02 09:47 版）改动核实：
- e2e 门禁 → 整文件，实跑 `13 passed`，真绿。
- 四段 pattern 回归 → 整文件 `review-materials-contract`，实跑 `54 passed`，真绿。
- `normal-spec-maker-consumption.test.mjs` 整文件 → **文件不存在，exit 1**；卡如实写「文件尚未落地」。
- 仍保留 2 处过滤：`make-decision-flows -t 'normal: step5 consumes clarify…'`（1 passed，目标真跑）、`p4-unit-roles --test-name-pattern='B5 根步骤表'`（1 passed，目标真跑）。新卡已加「必须核输出里具名 ✔ 行」的纪律段，但**命令本身仍检测不到零命中**。

### P7 / P8 —— P7 真绿但遮红；P8 五条全废

| 门禁 | 真退出码 | 实跑 | 整文件基线 | 判定 |
| --- | --- | --- | --- | --- |
| P7:839 `--test-name-pattern='ORACLE-PLAN-FIRST 首卡方法'` | 0 | tests 1 / pass 1 | `8 passed / 2 failed (10)`，exit 1 | 目标真跑；遮 2 条既有红 |
| P8:931 `--test-skip-pattern='公开首卡\|改坏必红'` | 0 | tests 8 / pass 8 | 同上 `8 passed / 2 failed` | 8 条真跑，靠 skip 排掉 2 条红 |
| P8:676/742/802/861/1188 | 0 | 全 skipped | — | 空匹配，见上 |

P8 卡里那句「`--test-skip-pattern` 写错时实测打错一处即 9 tests / 8 pass / 1 fail、exit 1，错法只会变红」我复核结论成立：把 `改坏必红` 打成 `改坏比红`，结果仍是 8/8/0（因为该用例名同时含「公开首卡」，被另一半 pattern 排掉）——**不影响「skip 式错法只会变红」的结论**，但 P8 引用的 9/8/1 那次具体读数不可复现。

## 五、整文件基线（决定 A 还是 B 的唯一依据）

| 文件 | 整文件真退出码 | 整文件读数 | 挡住 A 的既有红 |
| --- | --- | --- | --- |
| `spec-analyze-classes` | **0** | 16 passed | 无 → A 免费 |
| `knowledge-graph-stage-wiring` | **0** | 5 passed | 无 → A 免费 |
| `status-derivation` | **0** | 216 passed | 无 → A 免费 |
| `check-stage-steps` | **0** | 228 passed | 无 → A 免费 |
| `retirement-registry` / `n10-source-disposition` / `rule-tables` / `evidence-manifest` / `business-repo-experience-file` | **0** | 4 / 5 / 28 / 2 / 5 passed | 无 → A 免费 |
| `review-materials-contract` | 0 | 54 passed | 无 |
| `phase-scratch-lifecycle` | 0 | 24 passed | 无 |
| `ui-stage-review` | 0 | 19 passed | 无 |
| `prd-sectional-review` | 1 | 5 passed / **1 failed**（`不引入新的用户答复要求，不改冻结审查与 steps schema`） | 1 条 |
| `make-decision-flows` | 1 | 29 passed / **1 failed**（`root keeps N6 15 slugs…`） | 1 条 |
| `acceptance-plan` | 1 | 92 passed / **1 failed**（`ORACLE-P3-CONTROL` 组） | 1 条 |
| `review-decision-baseline` | 1 | 68 passed / **2 failed**（`ORACLE-C07-REVIEW` 大文本两条） | 2 条 |
| `phase-author-first-card` | 1 | 8 passed / **2 failed**（`公开首卡`、`改坏必红`） | 2 条 |
| `p4-unit-roles` | 1 | 12 passed / **2 failed**（B12、四阶段上下文） | 2 条 |
| `n11-discussion-quality` | 1 | 21 passed / **2 failed**（`ORACLE-N11-STEP-COVERAGE`） | 2 条 |
| `dispatch-quality` | 1 | 39 passed / **6 failed** | 6 条 |
| `ui-stage-build-code` | 1 | 12 passed / **6 failed** | 6 条 |
| `final-chain-runner` | 1 | 274 passed / **6 failed** | 6 条 |
| `decision-evidence-consumption` | 1 | 121 passed / **6 failed** / 2 skipped | 6 条 |
| `auto-recovery` | 1 | 5 passed / **14 failed** | 14 条 |
| `n11-capability-gaps` | 1 | 50 passed / **1 failed**（`ORACLE-N11-PAGE-OPEN` 组，非被过滤组） | 1 条 |
| `convergence-defaults` | 1 | 6 failed，全 fixture ENOENT | 环境缺件 |

## 六、改法建议（逐条判定，未执行）

**A = 整文件跑；B = 保留过滤 + 计数断言**

先说 B 的正确形态（这一点决定了很多条能不能用 B）：
- **`node --test` 不能用「断言 tests == N」**。实测零命中与单命中的 `tests` 都是 1。必须断言输出里出现具名 `✔ <用例名>`：`grep -c "^✔ B5 根步骤表" == 1`。该做法实测能区分（真命中 1、零命中 0）。
- **`vitest` 可以断言 `Tests` 行**：真命中读到 `9 passed`，零命中读到 `23 skipped`，两者可分辨。断言「`N passed` 且 `skipped != total`」。

| 门禁 | 建议 | 理由 |
| --- | --- | --- |
| **P8:676** | **A（必改）** | `ORACLE-READER-COMPAT` 不存在，任何 B 都只是断言 0==0。改成整文件后：final-chain-runner 6 failed/274 passed、decision-evidence-consumption 6 failed/121 passed。这两份红要先归因再决定是否拆 |
| **P8:742** | **A（必改）** | 同上，整文件 6 failed / 121 passed / 2 skipped |
| **P8:802** | **A（免费）** | 整文件 216 passed、exit 0，直接换，零代价 |
| **P8:861** | **A（免费）** | 整文件 228 passed、exit 0，直接换，零代价 |
| **P8:1188** | **A** | 853 skipped 的 Phase 级 gate_cmd；换整文件后按上行读数，或先降级为「不作门禁，只作披露」 |
| **P16:648** | **A（先装 runner）** | `pnpm exec vitest` 254。装好依赖后整文件 6 failed / 12 passed，须先归因这 6 条 |
| **P15:441 / P15:676** | **A（必改）** | 这条现在就是红的（13 failed）。过滤式只是把 14 条红缩成 13 条，没解决任何事。改成整文件，读数 14 failed / 5 passed |
| **P3:857** | **A + 先修 fixture** | 5/6 条是 `delivery-quality-foundation-20261122/spec.md` 缺失的 setup 失败。先补 fixture，再整文件跑，剩下的才是真目标信号 |
| **P13:444 / 517 / 727** | **A（免费，强烈建议）** | 整文件 16 passed、exit 0。过滤没有任何收益，只增加假绿面 |
| **P14:648** | **A** | 整文件 92 passed / 1 failed（在 `ORACLE-P3-CONTROL` 组，与本卡无关）。1 条既有红写进基线即可 |
| **P5:482 / 556 / 751** | **A** | 整文件 21 passed / 2 failed（`ORACLE-N11-STEP-COVERAGE`）。2 条红改前就有，写进基线 |
| **P1:468 / P1:561** | **A** | 整文件 29 passed / 1 failed（`root keeps N6 15 slugs…`，改前既有） |
| **P11:594 / 687 / 783 / 1077** | **A** | 同一文件，整文件 1 条既有红，合并成一条命令即可 |
| **P7:839** | **B（推荐）** | 整文件 8/8/2；卡要的只是「首卡方法存在」。用 B：断言具名 `✔ ORACLE-PLAN-FIRST 首卡方法…` 出现 1 次 |
| **P10:667** | **B（推荐）** | 整文件 12/2。卡已写明「须核具名 ✔ 行」，把这句话落成命令即可 |
| **P8:931** | **保持现状 + 写明基线** | skip 式方向安全（错法只会变红），且 8/8 真实；只需把「整文件 8 passed / 2 failed、2 条改前既有」写死在旁边 |
| **P3:715** | **B** | 整文件 5/1（1 条既有红）。断言具名 ✔ 出现 1 次 |

**我的判断：能 A 的全部 A。** 只有 4 条值得留过滤（P7:839、P10:667、P3:715、P8:931），因为这四条的目标断言本身就是「某一条用例在」，且整文件各带 1–2 条与本卡无关的既有红；留过滤但把「具名 ✔ 行」写成机器断言，比 A 更能表达意图。其余 23 条里，P13 的三条、P8:802/861 这两条属于「零代价就能换真」，应立刻改。

## 七、最危险排序（RED 早该红却没红）

1. **P8 全组（5 条，853 skipped）** — `ORACLE-READER-COMPAT` 是空气。T001–T004 四条任务卡的核心目标断言（ORACLE-ROUTE-008）从未运行过一次，而四个门禁全部 exit 0。这是 19 卡里唯一「整张卡的门禁面全部失效」的情况。
2. **P15:441 / 676** — 这条现在是 13 failed 的真红，但卡片写「客观检查预期 0」。`ORACLE-AUTO-RECOVERY` 的三列四类表根本不存在。任何读卡的人都会把它当成会转绿的活。
3. **P3:857** — 卡片写预期 0，实际 exit 1；且 5/6 的失败是 `delivery-quality-foundation-20261122` fixture 不存在，说明这条门禁在一个缺件环境里被当成「预期 0」写了进去。
4. **P16:648** — 命令 254，一次都没跑过。ORACLE-ROUTE-020 的截图断言零执行。
5. 其后是「真绿但遮红」那 12 条：它们本身没说谎，但把 1–6 条既有红挡在视野外，最容易让下一手误判「这文件是绿的」。

## 八、未做 / 限制

- 未改任何卡、任何 test、任何 `skills/`。
- P18:451、P17:332、P14:409–417、P11:324/325、P13:278、P3:348、P5:337、P7:425、P10:340/368、P8:370/389 这些**「怎么验证？」块里的同形过滤命令**不在 27 个门禁字段里，但我逐条实跑并记录了读数；它们与门禁字段重复或近似，改的时候要一起改。
- P19、P2、P4、P6、P12、P17、P18 的门禁字段无过滤参数，不在本次范围内。
- P10 与 P18 在我测期间（09:46–09:47）被并发修改，本报告按 09:58 快照重跑；P10 结论按新版。
