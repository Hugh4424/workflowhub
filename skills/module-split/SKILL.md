---
name: module-split
description: 按可独立运行、独立验收、独立回退三条边界判断一个模块该拆、该并还是该写例外，并给出 12 字段拆并卡。
---

# Module Split

读者：给一个模块定边界、判断两个功能该不该并、或在不能拆时写例外的模块作者，以及核这些判断的审查者。
读完要能：按六步写出一张拆并卡，用检查器自检，并说清为什么不是按文件数拆。
判断理由只认边界事实；文件数、目录数、行数、测试数都不作依据。

## 先读什么

- 五条架构规则在 `specs/backend/architecture.md`，模块知识卡字段在 `skills/knowledge-graph/SKILL.md#模块知识卡`，包的拆并判据在 `skills/task-breakdown/SKILL.md`；本文只引用，不复述。
- 新功能先读 `specs/modules/index.md`；缺卡不写规格增量，旧改不选落点。
- 首次判或要对照七种真实判定时读 `references/sample-t004.md`；日常只读本文。

<a id="split-method"></a>

## 六步怎么判

按顺序走，每一步只回答一个问题；上一问答不出就停在该步，不往下猜。

0. **业务句与候选**：写动作、对象、失败信号三件；候选只写模块名与它管的业务能力，不写文件或目录清单。
1. **运行边界**：给一条可单独触发的真实入口（命令或公开符号）与失败信号；入口只调测试不算运行边界，缺它就停。
2. **验收边界**：给一条独立 oracle（测试名、命令或断言），写清改 A 是否必须改 B；两个功能共用同一条 oracle，说明还分不开。
3. **回退边界**：给一个单独回退动作，写回退后谁还能跑；回退要连累别的模块，说明边界还没切开。
4. **影响方向与四件**：写状态 owner、依赖方向与至少一个生产消费者；判「并」写共享状态、调用方向、拆开条件与 owner；判「例外」写原因、影响、owner 与恢复条件。
5. **三态判定**：只写 `拆`、`并`、`例外` 之一，逐条写三条边界的成立或不成立，再给能复跑的验收命令、期望退出码、证据落点与日期。

互相调用的两个功能默认拆；判「并」必须在四件里写 `不能拆原因：<具体证据>`，只写「放一起方便」不够。
四道防文件数：输入禁文件清单、判据表、检查器拒收、审查问句。

### 三态判据表

| 判定 | 运行边界 | 验收边界 | 回退边界 | 状态 owner | 依据 | 四件 |
| --- | --- | --- | --- | --- | --- | --- |
| 拆 | 独立入口 | 独立 oracle | 单独回退 | 分开的写面 | 三边界各自成立 | 不填 |
| 并 | 同一入口 | 同一 oracle | 同一次回退 | 同一个 owner | 三边界同属一 owner 且确实不能拆 | 共享状态、调用方向、拆开条件、owner |
| 例外 | 暂无可触发入口 | 暂无独立 oracle | 暂无单独回退 | 有具名暂管 owner | 写清判不了的原因 | 原因、影响、owner、恢复条件 |

<a id="split-card"></a>

## 拆并卡写哪 12 个字段

一张卡一个模块，标题写成 `### <模块> — <判定>`；字段一行一个，按下列名称与顺序写。

```markdown
### <模块> — <拆|并|例外>
- 业务句：
- 候选模块：
- 运行边界：
- 验收边界：
- 回退边界：
- 状态 owner：
- 依赖方向：
- 消费者：
- 判定：
- 依据：
- 合并或例外的四件：
- 验收命令与证据：
```

第 11 个字段判「拆」时写「不适用」并说明四件不填；判「并」时拆开条件必须同时写 owner 与触发条件，否则不算可拆。

<a id="split-counterexamples"></a>

## 八条反例

检查器报错时对照这八条定位，不再另读手册。

1. 候选写「有 8 个文件」判拆 → `FILE_COUNT_ONLY`。
2. 依据写「三个子目录所以拆」→ `FILE_COUNT_ONLY`。
3. 互相调用的功能判「并」，四件齐但没写不能拆的证据 → `MUTUAL_MERGE`；四件缺 → `MERGE_REASON_MISSING`。
4. 判「拆」但验收边界与别的模块共用同一 oracle → `SHARED_ACCEPTANCE`。
5. 判「拆」却没有回退边界 → `NO_ROLLBACK`。
6. 判「例外」缺 owner 或恢复条件 → `EXCEPTION_REASON_MISSING`。
7. 消费者只有测试文件 → `NO_REAL_CONSUMER`。
8. owner 或恢复条件写 `TBD`、待定、以后补 → `PLACEHOLDER_OWNER`。

<a id="split-acceptance"></a>

## 怎么验

1. `node skills/module-split/scripts/check-split-card.mjs skills/module-split/references/sample-t004.md`，期望退出 0 并打印 `OK 7 card(s)`。
2. `node skills/module-split/scripts/check-split-card.mjs tests/fixtures/module-split/good-split.md`，期望退出 0。
3. `npx --no-install vitest run tests/contract/module-split-contract.test.mjs`，期望退出 0。
4. `node tools/cli/build-skill-manifests.mjs --check`，期望退出 0。

检查器只判形状（字段齐、序对、判定枚举、四件齐、无禁用理由），不判结论对错；结论交独立审查与人读。
覆盖上限：只证卡形状与样例可判，不证迁移后的收益，也不替代模块文档。

## 什么不算本方法

- 不做全仓模块重划，不迁 `runtime/`、`tools/` 的代码。
- 不改 `specs/backend/architecture.md` 的五条规则与 `specs/api/contract.md` 的合同正文。
- 不新增公共命令、运行时 gate 或第二套进度账。
