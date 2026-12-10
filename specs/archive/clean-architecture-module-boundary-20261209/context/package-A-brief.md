# 包 A 上下文：规则与反例（AC1）

## 本包结果

`specs/backend/architecture.md#专业规则与失败边界` 写出五条可判规则、依赖复验方法与纯查询豁免；`#真实consumer与接缝` 加一行指针；新增 `tests/contract/clean-architecture-rules.test.mjs` 四个反例；`quality/tests/dependency-edges.json` 三面结论。

## 消费者

T003 选模块与旧调用；T007 规划强制点；T011 回归引用。

## 验收

AC1：D1 + D2①-④ + D5；正例绿、四反例红、D5 读者五问答对。

## 具体要设计清楚

1. **五条规则正文**：每条写什么、用捕获链哪一行举例、什么算违反。规则一领域只做判断；规则二内侧声明接口；规则三用例串动作；规则四技术留外侧、入口唯一装配；规则五从内到外、纯查询豁免。
2. **四个反例**：隔离副本怎么造、改哪一行、跑什么命令、期望哪条断言红。
   - D2① 把拒绝移进文件适配器并删纯判断。
   - D2② 给内层加 `node:fs`/具体写作者/读环境选实现/直接 new；跨模块引用具体实现。
   - D2③ 把 `verify` 输入的 `receipt_ref` 改 `receiptRef`，旧复用/错配断言红。
   - D2④ 给 `readTaskFacts` 加两层纯转发，豁免失效。
3. **依赖三面**：内层空结论用 T001 `P2/T001/node-fs-copy.*` 负例；外侧 `stage-runtime.mjs` 对 `output-reuse.mjs`/`node:fs` 的边；跨模块 `run-command.mjs:10` 的 `isSameBytes` 边；`dependency-edges.json` 的形状。
4. **D5 读者五问**：哪行业务、哪行读文件/模型、哪行选实现、哪行纯查询、四反例各违反哪条；签字文件 `quality/tests/d5-reader-readback.md`。
5. **回退**：只回退正文/指针/新测试，不动生产。
6. **风险**：规则写成口号、反例只测文本、T001 缺件影响、T003 读取锚错位。

## 不做

不写 spec；不改生产代码；不建全仓目录；不迁旧代码；不做 T003/T004/T005/T006/T011 的活。

## 开工先读

`context/shared-context.md`；`skills/spec-maker/SKILL.md`；`skills/unit-kernel/SKILL.md`；`skills/spec-plan/SKILL.md`；`skills/spec-plan/templates/phase-template.md`；`skills/material-writing/SKILL.md`；`skills/wh-review/SKILL.md`；`skills/wh-review/contracts/spec-maker.md`；`skills/backend-testing/SKILL.md`。
