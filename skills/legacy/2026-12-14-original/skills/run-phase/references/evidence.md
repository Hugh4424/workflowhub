# 证据：放哪、叫什么、证明什么（P-ref）

linked 正本：从 `skills/run-phase/SKILL.md` 逐行搬移（原文行 350–400），未改写。

**目录**：一个 AC 一个目录，类型做子目录，末段带 AC 编号与类型，不带日期、不带执行者名字。

```text
quality/evidence/<phase>/acceptance/<AC-id>/
  doc-1/    flow-2/    command-1/    …

`<phase>` 是阶段名与 P 编号两段（`build-plan/P7`）；丢了 `<AC-id>` 这一段，索引就点不回原件，按没落算。
```

**只此一种写法：目录式**。卡里、回填里、索引行里给证据只给到目录（`.../acceptance/<AC-id>/<类型>/`），
不给单个文件路径。**给文件路径按没落算**：读器 `node tools/cli/check-phase-acceptance.mjs --phase=<卡>`
读「证据是哪一份」时只认目录形状；**文件式**指针（`.../face-1/report.md` 这种）在仓内找不到就判缺件，
不因为「它是一条计划中的产物」放行。**迁移只在下次重跑该 AC 时做**：历史材料里已有的文件式写法不批量改，
历史缺件写 owner 与恢复条件，不为了变绿改读器让它同时支持两种。

**两类证据分目录，不混写在同一个子目录**：

- **真跑过的痕迹**：命令回执 `receipt.json`／`stdout.txt`／`stderr.txt`、流程 `trace.jsonl`、截图与 `console.txt`——
  由本次运行产生，`use.json` 里的 commit 与时间对得上本次。
- **步骤说明**：`before.md`／`after.md`／`diff.md` 这一类写下来的说明文字。

「写清步骤」不等于「真做一次」：只有**步骤说明**没有**真跑过的痕迹**的证据，`verdict.md` 记「只证明形式」，
不算通过；两类放在同一个子目录里也同样判不合格。

**一份索引**：`quality/evidence/<phase>/acceptance/index.json`（不是每条 AC 一份），一条 AC 的每一类证据各一行：
`{ac, type, requirements:[], intent_refs:[], evidence_dir, verdict, run_at, commit}`。
定位只有一条路：给 AC 编号，查索引里该编号的全部行，按 `type` 进对应子目录。

**每个证据目录的共同件**（缺一件该条不算本次产生）：

- `use.json`：谁、何时、拿了什么真实输入（ref ＋ sha256）、做了什么动作、起止时间、commit。
- `verdict.md`：判者 id、独立性声明（未参与实现与写卡）、判了什么、结论、限制、未覆盖。
- 命令类另加 `receipt.json`（argv、cwd、exit、signal、timeout、运行身份）与 `stdout.txt`、`stderr.txt`。

**按类型另要什么**（卡里只说类型，件名在这里查）：

| 类型 | 必须有的件 | 判「用起来了」看哪件 |
| --- | --- | --- |
| 命令／CLI | `receipt.json`＋`stdout.txt`＋`stderr.txt` | 真实 argv 与实际输出行；不只看退出码；空输出不算通过 |
| 界面 | 两尺寸截图（1440×900、390×844）＋`console.txt`＋`dom.txt` | 页面上能看到的变化，控制台无错 |
| 接口／API | `request.http`＋`response.json`＋`headers.txt` | 真实请求的真实响应，含错误分支 |
| 数据 | `before.json`＋`after.json`＋`delta.json` | 前后差异可复算 |
| 技能／Markdown／文档 | `before.md`＋`after.md`＋`diff.md`＋`consumer-run/` | 下一位只读 `after.md` 真做出东西；没有 `consumer-run/` 不算 |
| 流程／方法 | `trace.jsonl`＋`result.json`＋`consumer-run/` | 照方法跑完一轮，产物可指认 |

**`consumer-run/` 里必须有三件**：①他做出来的产物；②他卡住的位置（`blocked_at`，行号＋缺什么；做完了写 `null`）；③下游接受者接下这个产物并做了什么。没有 `consumer-run/` 的证据，`verdict.md` 一律记「只证明形式」。

**`step-evidence` 摘要与索引的关系**：`quality/evidence/step-evidence/build-code-<步>-<slug>.json` 是步骤摘要（本步做了什么、原件在哪），`acceptance/index.json` 是验收结论索引（每条 AC 的证据目录与判定）。两者互不替代：摘要指向原件，索引指向 AC；`verdict.md` 由独立判者写，实现者与测试者都不写。

**证明什么**：每条证据的索引行必须声明 `requirements` 与 `intent_refs`（取自卡的需求承接表）；反查用一次性只读查询完成，不新增检查器。查不出对应行的 AC 记断链，断链的 Phase 不算完成。
日期与执行者只写进 `use.json` 与 `verdict.md` 的字段，不进路径。
