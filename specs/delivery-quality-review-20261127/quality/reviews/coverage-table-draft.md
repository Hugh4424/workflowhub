# 原始需求覆盖表（第 11 步核对用）

时间：2026-11-28。数据来自当前 decision-log 与 spec。

## 一、分母

| 项 | 数量 | 来源 |
| --- | --- | --- |
| 原始需求行（唯一 R 编号） | 68 | `decision-log.md` 需求表 |
| spec 的功能需求 | 18 | `spec.md` FR 定义 |
| spec 的验收判据 | 18 | `spec.md` Appendix A |
| Phase 卡 | 10 | `phases/P1-P10` |
| 任务 | 38 | 十张卡的任务标题 |

## 二、原始需求覆盖

| 去向 | 条数 | 说明 |
| --- | --- | --- |
| 有 FR／AC／Phase 四段承接 | **66** | 追踪表逐行可查 |
| 显式退役或取代 | **2** | 见下 |

### 已声明不做（不算缺口，单列）

| 编号 | 去向 | 决定原文 |
| --- | --- | --- |
| R-013 | 已撤销 | U-016 撤销；同源两遍意见趋同，第二次无增量；由 R-037 替代（`decision-log.md:44`、`:989`） |
| R-061 | 已取代 | U-037／U-038；六节口径改七节，原口径不再执行（`decision-log.md:92`、`:1030`） |

spec.md:717 已写明两条不进实现。

## 三、AC 覆盖

**18 条 AC 全部至少被一张 Phase 卡的「覆盖 AC」列出。**

| Phase | 承接的 AC |
| --- | --- |
| P1 | AC-INTENT-001、AC-INTENT-002、AC-RECORD-001 |
| P2 | AC-DISPATCH-001 |
| P3 | AC-REVIEW-001、AC-REVIEW-002、AC-REVIEW-003 |
| P4 | AC-REVIEW-004、AC-ROLE-001 |
| P5 | AC-SUMMARY-001、AC-REFLECT-001 |
| P6 | 前六项末验 ＋ AC-PARALLEL-001、AC-STAGE-001、AC-ACCEPT-001 |
| P7 | AC-GATE-001 |
| P8 | AC-ENFORCE-001 |
| P9 | AC-COST-001 |
| P10 | AC-CLOSE-001 |

P6 的 14 条里，11 条是末验引用（前六卡的），3 条是它自己承接的（验收 12／13／14）。

## 四、本步结论

**未发现遗漏。** 66 条现行需求各有四段承接；2 条有决定原文的退役条目单列；18 条 AC 各有 Phase 承接。
