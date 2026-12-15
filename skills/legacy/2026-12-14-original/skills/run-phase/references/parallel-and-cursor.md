# 多 Phase 并行、三角色派发回执与游标（P-ref）

linked 正本：从 `skills/run-phase/SKILL.md` 逐行搬移（原文行 199–204、432–432、436–442），未改写。

多张 Phase 卡可同批开工，判据只有写集：**写集不相交即可并行，最多三包在途；写集相交才串行**，后写者开工前重读前写者当前字节（内核 R2）。不按「一次只派一个」限流，也不按 Phase 数或工时改判。

- **沿用现有写集成对检查**：能否并行读 `tools/cli/stage-runtime.mjs` 的 `P2/T009 — the one pair check`；同一写集的 Phase 成对拒绝，不另建机器门、不放宽写集检查。
- **每包起止与总墙钟**：每包在证据区记实际开始、结束与总墙钟读数；读数只作观察，不设硬门、不据此改验收。
- **不砍质量面**：并行不减少同源/异源审查、独立测试与陌生人回放；每包仍按第 8 步自派，按内核 `#单元最低流程件` 交原答。
- **设计侧草案制**：`spec.md` 与 `phases/index.md` 是单写文件；每包只写自己的 `spec-delta-<包>.md` 与索引行草案，由主会话单写主串行合并，并行包不抢写同一文件。
本 Phase 的 dev、review、test 三次派发每次带 `--role` 与 `--target-commit`，brief 与 `dispatch-receipt.json` 落在 `quality/evidence/phase-dispatch/<P>/<role>/`；阶段收口读三份回执，缺一份就不收口。
`phase_progress` 游标已按 phase 分键、按 `phase_id` 读：宪法 `CONSTITUTION.md:174` 要求「进度位置按阶段分键……同一阶段内多个 Phase 并行时各按自己的 Phase 分开存、读时按自己那一份读」，代码侧（`tools/cli/stage-runtime.mjs` 与 `tools/cli/check-stage-steps.mjs`）现在就是按这一条落地的——同一 stage 内一个 Phase 一条行，写入只覆盖自己那条，读侧只取自己那条。多 Phase 并存时读侧不按行位置取：没给 `--phase` 就是具名缺口（检查器报「当前 Phase unavailable…」，收口步报 `DISPATCH_PHASE_UNBOUND`），补上 `--phase=<P#>` 才判。按下面三句执行：

1. **只记最近一次**：它定位**本 Phase** 最近一次执行落点，不证明完成、不形成历史序列；同一 Phase 重写只覆盖自己那条行，不覆盖别的 Phase。既不许当成完成事实，也不表示可以拿它判先后。
2. **收口读回执**：阶段收口读本次的派发回执与证据原件——每份回执带自己的 `phase_id` 与实际 base commit（同一次写入的 `phase_progress.base_head` 字段，不是游标的位置值），游标值不当结论。
3. **不得当基线**：并行时每张卡用自己的 base commit 与回执；游标的位置值不进任何回执的「基线」一栏，也不用来证明谁先谁后。**不要求各卡基线互不相同**——合法的并行 Phase 完全可以从同一 HEAD 开工。

分键已在代码侧落地，本技能不私自改宪法或加字段；多 Phase 并用时的读写口径就是上面三句。
