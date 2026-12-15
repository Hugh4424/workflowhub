# 更新配方：检测、缓存、合并、读回与冲突

本件是 `skills/knowledge-graph/SKILL.md`「更新」「Git交付与冲突」两节的已装库正本。
只有本次要更新图或处理图冲突时才读；正文只留决定、边界与完成条件。
执行前按实际安装源码与顶级 help 核实际签名，不以版本号设门；缺所需能力只报该动作 unavailable，不自动升级。

## 保留什么

保即将修改的 graph/manifest/analysis 等具名文件唯一旧原件及必要 hash，理由是随后会修改。
不保存目录快照，不拷整棵 cache，不改原历史报告。

## 检测与语义候选

检测只证明磁盘相对 manifest 的内容变化；manifest 不含完整 prompt/mode 身份。
root 与文件用 realpath，`prompt_file` 必须是 `Path`；本次使用的 prompt 文件由实际宿主提供并先读取。
缺失或不可读则该文档动作 unavailable，不用空 prompt 替代；mode 沿真实原图，不默认切 deep。

`actual_document_paths` 来自同 root 完整检测的语义候选，先按路径比较结果摘要，不输出全树清单。
`actual_mode` 默认 `None` 仅在本次原 namespace 确为默认时使用；内容、prompt 指纹、mode 分别记录。
legacy 无指纹 cache 虽可被库返回，vintage 仍 unknown，不能静默称最新或自动付费重抽。
已有同内容/同 prompt/mode 缓存优先免费重放；内容未变且当前缓存 hit 的文档不重复抽。
非法/缺失缓存保原错误；不拿一个命中推全库命中。

```python
from pathlib import Path
from graphify.detect import detect_incremental
from graphify.cache import check_semantic_cache, prompt_fingerprint
root = Path(project_input).resolve()
prompt_file = Path(actual_prompt_file).resolve(strict=True)
changes = detect_incremental(root, manifest_path=str(root/'graphify-out/manifest.json'),
                             kind='semantic', cache_root=root)
nodes, edges, hyperedges, misses = check_semantic_cache(
    actual_document_paths, root=root, cache_root=root,
    mode=actual_mode, prompt_file=prompt_file)
```

## 成本与许可

input/output/cacheRead 按主/子代理与抽取调用的可得 usage 分列；bytes/calls/elapsed 可补，但不换算成真实 token。
历史一次性建图成本单列，不用全库通读或文件均价作收益分母/可靠上限；缺完整 usage 不判净消耗不劣化。

## 代码层与文档层分别执行

纯代码更新的 CLI 是 `graphify update . --no-cluster`，它**不更新文档**；exit 1 同时可能是无工作或失败。
现图有未解决的重放/保存风险时，先用库在本次隔离临时输出构造候选，不能先让 CLI 写真实 graph 再比对。
提取仅本次变动代码，用 `extract(paths, root=root, cache_root=temporary_root)`。
零 symbol 文件也以真实 `extracted_sources`/`ast_sources` 声明此次已抽来源；只对真实删除文件传 `prune_sources`，不能把仍存在的 changed 来源放进去。

文档按批准范围让宿主子代理产出 chunk：每 node/edge/hyperedge 保真实 originating `source_file`。
关系置信度、引用位置、实际 usage 和失败要可回读；同一文档分 chunk 时先集齐完整贡献，逐 chunk 保存不能替换掉其它 chunk。
partial/failed 来源不盖完成 hash；把语义 node/edge 明确标 `_origin='semantic'`，避免 `L12` 位置被误认 AST。

对完整且来源已核的文档 chunk，现有 `save_semantic_cache(..., root=root, cache_root=root, mode=actual_mode, prompt_file=prompt_file, allowed_source_files=actual_dispatched_sources)` 负责缓存键。
按同来源分片时复用其 `merge_existing`/`partial_source_files` 实际语义，先核完整覆盖与旧版本，不能混旧内容分片。
缓存保存可能先于 graph 写入，因此缓存 hit 本身不证明已入图；写图拒绝后保失败和待重放，不伪造 manifest 成功。

已有图用正常库合并，不手改 graph/manifest/cache，不靠禁用 dedup 强保 raw ID；合并签名见下节。
无现图的首次宿主文档流程使用库 `build([ast_chunk, semantic_chunk], root=root)`，不是忽略语义 dedup 的手拼图。
沿现图方向，不要为凑计数切 directed/undirected；对 raw ID 缺失逐 canonical 和具名关系映射判断，不能凭节点数差/label 不出现删或重抽。

```python
from graphify.build import build_merge
candidate = build_merge(complete_chunks, graph_path=root/'graphify-out/graph.json',
                        root=root, prune_sources=actually_deleted_sources or None,
                        ast_sources=actually_extracted_code_sources or None)
```

## Phase 内更新与提交

Phase 内以 `graphify update . --no-cluster` 的实际退出、输出与图 payload 字节变化共同判定：
exit 0 也可能是 unchanged，真实工具无变化会打印 `no incremental changes`/`outputs left untouched`，或 `none of the … scanned files differ` 且 exit 0。
updated 必须以 graph.json/manifest/analysis/cache/semantic 的 payload blob 实际变化为证；stat-index 等 sidecar 只单列、不冒更新。
图失败、超时或缺工具、无 graphify-out 目录均按实际状态如实记录，不阻断该 Phase 的其它安全工作。

## 写前核贡献，保存后读回

对候选逐项比较所有**未改来源**的 node 属性、关系（两端/relation/origin/位置及属性）和 hyperedge 贡献。
同节点被多来源引用时也核未改关系不会被归属替换吞掉；合法删除/去重必须有实际来源与关系保全解释。
发现未改贡献丢失、缓存异常全 miss、候选不可复现或保存保护拒绝，停止该写入并给原因与精确影响，不 force、不把全 cache 重建当退路。

候选通过后由正常 `cluster`/`export.to_json` 保存，不传 force；只有 `to_json` 返回 True 且实际图读回吻合才更新 analysis 与 manifest。
社区保持 `Community N`，命名走 CLI 时强制 `--no-label`。
analysis 用同一候选图的 communities/cohesion/god_nodes/surprising_connections/suggest_questions 正常函数计算；surprises 仅随工具保留，不充当查询入口。
写后核端点、来源、未改贡献和原图方向，保真实警告。

manifest 沿 `save_manifest` 更新：代码仅 `kind='ast'`；文档仅把**本次图中实际持有且旧/新内容版本已证明匹配**的成功来源传 `kind='semantic'`，root 为同 realpath。
原始检测全集才可作 `scan_corpus`；未完整扫描时不传局部集冒全集；partial/failed 源用正常 `clear_semantic` 保持待抽，不给当前磁盘 hash 盖已完成章。
保存前后文件内容有漂移则停止盖章，回原 owner 重核；本次只读/未更新不得写 manifest。

代码图与文档图分别汇报 changed/replayed/unchanged/未更新及原因、候选内容版本/prompt 身份、实际图路径/hash、命令/退出/成本原件。
**退出 1 只有在实际差异为空、输出明确无工作且没有异常/保护拒绝时才解释为无变化**；否则是失败/unknown。
exit 0 后仍核文档实际入图及 hash，不能只读 “Code graph updated”。

<a id="git-交付与冲突"></a>

## Git 交付与冲突

图变化作为「非源码已知改动」单列精确路径与实际文件数，不计功能写集；graphify-out 之外仍按功能写集核对。
仓内只跟踪 `graph.json`、`manifest.json`、`.graphify_analysis.json` 及 `cache/semantic/` 所有递归真实条目；`.gitignore` 本身是治理文件另列。
语义缓存可能有 prompt namespace 多层目录，不能只用根层 `*.json` 漏项。
AST/stat-index、chunk、解释器/root、report、HTML、memory 及未知机器状态默认忽略。
知识文件先按实际 allowlist 逐路径 stage，再读回索引；不对整目录盲目 `git add`，不因 ignored 就删除未知字节。

`.gitattributes` 仅声明 `graphify-out/graph.json merge=graphify`，不安装 hook、local/global driver。
`graphify merge-driver BASE CURRENT OTHER` 只给两方结构并集，同 ID 双改时一方属性可能胜出。
先用三方原文及 hash 逐项裁定双改、删除与旧关系回流，再按正常局部更新生成最终图。
未定保冲突，不把 compose 成功当可靠自动合并。

manifest 逐来源核已抽取内容，不能并集出虚假新 hash；semantic cache 只复用同内容/同 prompt/mode 且同字节项，键相同异字节保冲突并查源。
analysis 只对已核合并 graph 重算，不并集两份社区；每类读回后分别给 closeout 真实结果。
清理仅本次新建、具名且确认可再生的临时物；不批清 cache 或 ignored 目录，原历史/私有/未知/未交付字节保具名例外。
