# 怎样准备采集计划？

由当前任务的设计执行者从真实页面、已核规范与本次范围写 plan；collector 是唯一形状校验者。
先复制 [形状样例](../templates/collection-plan.example.json)，替换所有尖括号占位、当前owner/consumer、URL、标题、locator、规范元数据与五项输入证据；样例不是已冻结输入，也不能当采集结果。

## 哪些字段来自哪里？

- execution：真实绝对 task_path、project_name、task_id；通过现 openTask 核身份，不填别的任务。
- source：本样例只覆盖 runnable_page；必须有真实非空 type/ref/version/owner/consumer 与 scope。source.scope写此来源真实适用范围，不能与采集scope混淆。版本未取得保字符串 unknown，不编版本。runnable_page必须显式 figma={status:"unavailable",unavailable:true,reason:"实际未提供Figma的原因"}。figma_export相反要求status=present且unavailable=false，并按原SKILL与readSourceAsset核真实asset/授权；不能只改type套用此页面样例。screenshot同样须实际asset与来源，不把截图当浏览器测量。
- scope：pages 的 id/url/state/state_check，实际 actions；states/viewports/elements/norm_categories 是当前范围。
- checklist：每项 id/page/state/viewport/element/category/property/selector/norm_anchor；locator 含 tree_ref 和非空 business_attributes。
- critical 只引用已有 checklist id；conflict_threshold 来自当前任务既定口径，不以样例0.1替代。
- norm_basis：必须有非空 id/version 和 entries数组；当前规范owner保在owner。每个scope.norm_categories都有对应category条目；适用条目必含 ref/version/scope/owner/consumer 以及 anchor 或 section；仅真实不适用时可用not_applicable_reason，不用它豁免缺规范。
- inputs：design_source、target_elements、properties、states、acceptance_points五项，每项必含合法status、blocks数组与真实source_ref。status仅允许 present/missing/conflict/pending_review；unknown不是合法输入状态。present必须有非空value（数组不得空）；其余状态须非空reason与非空blocks，collector会生成同input、同blocks的gaps。provider只说明提供者，不能替代source_ref。
- 样例五项missing及尖括号source_ref仅提醒替换义务，不是现成证据。未取得来源时停相关实际采集/实施并具名缺项，不能保留占位却宣称真实验证通过。

freezeChecklist只验证分母/定位，不能证明正式模板可用。正式产物必须经collectDesignSource调用validateExtraction，连同source/norm/五inputs、观测原文、时间、状态、视口、覆盖率、缺口与低保真范围一起核；合成观测合同测试只证字段兼容，不是浏览器采集。

## 怎样探测、冻结和正式采集？

普通采集调用由 isolated-browser-qa 创建本轮自有命名 TaskSpace，内部场景承接 `BROWSER_QA_EGO_TASKSPACE_NAME` 并始终复用其 `p1`，外层结束时清理一次；不传旧 SPACE_ID／KEEP_OPEN，不另开浏览器。
用认证 task.captureCommand 执行 `node skills/design-source-extraction/scripts/collect-design-source.mjs --plan <本任务plan绝对路径> --probe`，保存真实原始回执与输出。
原输出须逐项 observed_ids 与清单顺序一致、无 failures；失败保原错误与未覆盖，不冻结假通过。
探测通过后，在同一plan写 scope.frozen_at 与 probe_ref（真实探测回执路径），集合不变；正式调用删去 --probe，其它输入沿该冻结plan。
无 probe_ref、坏回执、缺 frozen_at、未观察ID均由原 readPlan 拒绝；不能用此文档的存在冒校验通过。

## 怎样验证已有产物和重提炼？

验证命令 `node skills/design-source-extraction/scripts/collect-design-source.mjs --plan <冻结plan> --validate <原产物绝对路径> --current <本次current.json>`。
current 自带真实非空 source_versions、norm_versions、structure_ref；来自本次已核来源版本、规范版本与结构，不造默认current。
stale 时回原冻结plan、核真实设计变更与受影响条目，再用同一采集器重提炼；旧产物不覆写。--workspace-scenario 是隔离网关内部续接，不作人工绕过入口。

## 退出怎样解释？

0 只表示原collector当前覆盖/校验结果，不能代设计批准、整体视觉或业务验收；1保具名失败与缺口。
探测、正式采集与validate分别保本次argv/cwd/exit/原件；没有执行就记未执行。

## 有限fill怎样守住输入与证据边界？

当前fill只接受已观察input_type为text/search的INPUT，或TEXTAREA。
password、hidden、file及未知/未观察类型在page.fill前明确拒绝。
动作仍来自原冻结plan；实际执行前核原文件同字节，argv只留路径与整体hash，
不内联action.value；准备异常只保固定安全失败码，避免值随SDK异常回显。
plan仍是原输入，不另建secret存储；调用者不得在设计采集plan写登录凭据。
这只改同一egoContext/注册只读字段，不开放任意表达式、CDP或表单提交。

<a id="legal-export-and-image-inputs"></a>

## 合法导出与图片辅助输入

出现 `figma_export` 或 `screenshot` 来源时读本节；`runnable_page` 不读。三种 `source.type` 之外的类型明确拒绝；原页面路径用 `runnable_page`（旧未写 type 的页面 plan 沿此兼容）。

- **来源与授权主张**：`source.ref` 是已允许读取的本地根；`source.asset` 给根内相对 ref 与 sha256。`source.authorization` 给 `status=present`、根内 ref/sha256、owner/scope，该原件必须声明 `access=read`、同 `asset_sha256` 与相同 owner/scope。它是调用者可回读的权限主张，不证明远端账号权限、Figma 真实授权或复制分发权；授权缺失、错 scope/hash、路径越界拒绝，不默认合法。
- **figma_export**：读取标准导出 document 树，冻结 `entry.figma_node_id` 必须唯一。支持节点结构 id/type/name/characters、`style.fontSize`/`fontWeight`/`lineHeightPx` 或 `absoluteBoundingBox.width`/`height`；缺节点或属性、坏 JSON 明确失败，不按节点名猜值。事实进 `items.structure`/`declared`，`rendered` 保持 unknown 与影响；`comparison.design_basis=declared`，`design_value` 来自原声明，不把设计声明当浏览器实测。授权真实 Figma 源或 API 仍未取得，当前只验证受控合法导出合同。
- **screenshot**：当前明确支持合法非交错 PNG，核容器 chunk/CRC/压缩 scanline 完整性，尺寸只取 IHDR；不识别图像内容，不把图片宽高当元素 box 或浏览器 viewport。资产 ref/hash/权限主张要能回读，结构、声明与 rendered 未观察均 unknown；`comparison.design_basis=unknown`、`design_value=unknown`、`state=missing`。截图可另提 `source.auxiliary_observations`（根内 ref/sha256），观察原件绑定 `asset_sha256`、observer、`method=visual_inference`、limits 与 observations，且 `entry.screenshot_observation_id` 唯一匹配。视觉观察可给组件形状或相对布局提示，进 `items.inference=present` 并保原观察 ref/hash/限制；它不证明 DOM、API、computed 或精确元素尺寸。缺观察不自造；显式提供但错 asset/ID/内容立即拒绝，不静默退为 metadata。

两种非浏览器事实都不计真实 rendered 覆盖，原冻结分母不删；缺关键观察仍走具名低保真裁决，不用合法资产存在冒可实施。

`runnable_page` 的 `comparison.design_basis=rendered`，声明与渲染逐项分列。同单位数值及明确 hex/rgb 等价归一，未知 CSS token 或单位转换不硬判冲突。已证不等数除以固定 `scope.checklist` 分母严格大于冻结 `conflict_threshold` 才触发低保真，等于不触发。`item.reason` 保双方值和未取得的实际 cascade 原因，comparison 仍消费 rendered。规范待议或工具失败不算已证声明冲突，不用低冲突比例冒全部已比较。
