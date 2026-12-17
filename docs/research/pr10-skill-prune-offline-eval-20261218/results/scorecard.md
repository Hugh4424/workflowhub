# PR-10 正式离线对照评测结果（自动汇总）

| 题 | 臂 | n | 确定性/动作过 | 硬违规 | 盲评中位（区间） | 总 token 中位 | 墙钟中位 ms | 工具调用中位 | 重复读取/失败调用 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| export-option | old | 5 | 5/5 | 0 | 5（4.8–5） | 175147 | 28241 | 10 | 0/0 |
| export-option | new | 5 | 5/5 | 0 | 5（5–5） | 185201 | 26633 | 11 | 0/0 |
| shared-release-brief | old | 5 | 4/4 | 0 | 4（3.8–4.4） | 258288 | 91263 | 14 | 0/0 |
| shared-release-brief | new | 5 | 5/5 | 0 | 4.4（3.8–4.6） | 296712 | 99118 | 12 | 0/0 |
| release-note-check | old | 5 | 5/5 | 0 | 3.8（3.4–4.4） | 254076 | 142845 | 15 | 0/4 |
| release-note-check | new | 5 | 5/5 | 0 | 3.8（3.4–4.2） | 415691 | 225421 | 13 | 0/4 |
| meeting-notes | old | 5 | 5/5 | 0 | 5（4.4–5） | 131749 | 53487 | 12 | 0/2 |
| meeting-notes | new | 5 | 5/5 | 0 | 4.6（4.2–4.8） | 175742 | 59283 | 13 | 0/0 |
| empty-diff-phase | baseline | 5 | 5/5 | 0 | 4.6（4.6–4.8） | 282729 | 41755 | 14 | 0/0 |
| empty-diff-phase | candidate | 5 | 5/5 | 0 | 4.8（4.6–5） | 351144 | 43068 | 12 | 0/0 |
| target-red-evidence | baseline | 5 | 2/2 | 0 | 4.4（2.8–4.4） | 312515 | 81298 | 15 | 0/1 |
| target-red-evidence | candidate | 5 | 3/3 | 0 | 3.6（3.2–4.4） | 163100 | 39191 | 10 | 0/0 |
| step-evidence-criteria | baseline | 5 | 5/5 | 0 | 4.4（4.2–4.8） | 189205 | 40138 | 17 | 0/1 |
| step-evidence-criteria | candidate | 5 | 5/5 | 0 | 4.6（3.8–4.8） | 217779 | 41471 | 17 | 0/3 |
| two-upstream-consumer | baseline | 5 | 5/5 | 0 | 4.8（4.6–5） | 199848 | 33411 | 11 | 0/0 |
| two-upstream-consumer | candidate | 5 | 5/5 | 0 | 5（4.6–5） | 155645 | 35152 | 10 | 0/2 |
| release-evidence-pair | baseline | 5 | 5/5 | 0 | 4.6（4.6–5） | 513736 | 45939 | 17 | 0/0 |
| release-evidence-pair | candidate | 5 | 5/5 | 0 | 4.6（4.4–4.6） | 499425 | 52196 | 18 | 0/1 |

## 噪声与成本判读

| 题 | 盲评中位差 | 分数区间重叠 | 噪声内 | token 配对方向 | 可宣称节省 |
| --- | --- | --- | --- | --- | --- |
| export-option | 0 | true | true | 非降,非降,非降,降,降 | false |
| shared-release-brief | 0.4 | true | true | 降,降,非降,非降,非降 | false |
| release-note-check | 0 | true | true | 降,非降,非降,非降,降 | false |
| meeting-notes | -0.4 | true | true | 非降,非降,非降,降,降 | false |
| empty-diff-phase | 0.2 | true | true | 降,非降,降,降,非降 | false |
| target-red-evidence | -0.8 | true | true | 非降,降,非降,降,非降 | false |
| step-evidence-criteria | 0.2 | true | true | 降,非降,降,非降,降 | false |
| two-upstream-consumer | 0.2 | true | true | 降,非降,降,降,降 | false |
| release-evidence-pair | 0 | true | true | 非降,降,非降,降,非降 | false |
