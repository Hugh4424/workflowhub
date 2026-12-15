# 更新配方：已装库的检测、缓存与合并入口

本件是 `skills/knowledge-graph/SKILL.md`「更新：比较真实版本，正常局部重放」移出的已装库签名正本；正文只在更新分支留指针。

执行前按实际安装源码与顶级 help 核实际签名，不以版本号设门；缺所需能力只报该动作 unavailable，不自动升级。

## 检测与语义缓存入口

参数语义（`actual_document_paths`、`actual_mode`）与内容/prompt/mode 的记录规则留在正文「更新」节，本件不复制。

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

## 已有图的合并入口

何时用、写前核什么，见正文「更新」节的「写前核贡献，保存后读回」。

```python
from graphify.build import build_merge
candidate = build_merge(complete_chunks, graph_path=root/'graphify-out/graph.json',
                        root=root, prune_sources=actually_deleted_sources or None,
                        ast_sources=actually_extracted_code_sources or None)
```
