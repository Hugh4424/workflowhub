# 外部能力仓内副本

规范来源读者从这里离线读取三份已选能力；登记权威为 `skills/catalog.yaml` 的同名 absorbed 条目。上游只用于固定版本核对与更新比较，不覆盖仓内副本。公开可读不代表已获许可；两份未声明许可的复制按本任务 decision-log U-008／U-009 的用户选择执行，风险由项目所有者本人承担。

脚本入库不执行，不安装、不自动加载，不把目录存在、readiness 分数或来源登记当成能力执行与产品验收通过。WorkflowHub 的当前 spec／Phase／facts 分责优先；不引入上游六材料双写、重开状态或评分放行。

## spec-driven-production

- 上游项目／真实 URL：WenjiaWang/spec-driven-production，https://modelscope.cn/skills/WenjiaWang/spec-driven-production 。
- 文件／段落：根目录文字闭包，入口 `SKILL.md`，分责与变更见 `references/execution.md`；其余模板、参考、说明与脚本保原字节。
- 固定版本：`000b04a2a3553bddcf991b3dc42f9a5a2746fa6f`。
- 许可：未声明（元数据 License 空，固定闭包无 LICENSE／NOTICE）；复制/分发权限仍 unknown，不写已获许可。
- 本地路径：`skills/external/spec-driven-production/`。
- 本地改动：无；15 文件、84,275 bytes，逐文件与固定版本大小和 SHA256 一致。原仓 17 文件中排除 `.gitattributes`（45 bytes）和 `.gitignore`（39 bytes）。
- 更新策略：用户本人（skills registry 维护者，同一人；decision-log U-024）在采用前、上游变化或维护计划到期时，手工比较 `repo/files?Recursive=true` 与同入口 `Revision=<固定版本>` 的路径/大小/SHA256，再核 `git ls-remote`；提交历史不可判定，失败保 unknown/unavailable。查询时点未发现更新不代表未来无更新；不自动追 HEAD。

## material-agent-readiness-eval-markdown

- 上游项目／真实 URL：WenjiaWang/material-agent-readiness-eval，https://modelscope.cn/skills/WenjiaWang/material-agent-readiness-eval 。
- 文件／段落：只复制固定仓的 `skills/material-agent-readiness-eval-markdown/` 完整 12 文件；入口 `SKILL.md`，GUIDE 的层次/评估剖面见 `references/layer-model.md`、`references/assessment-profiles.md`，AUDIT 另需原 scripts/assets。
- 固定版本：`b62e87f3f91868033106b21f6398f0fd6d3d2043`。
- 许可：未声明（元数据 License 空，固定仓无 LICENSE／NOTICE）；复制/分发权限仍 unknown。
- 本地路径：`skills/external/material-agent-readiness-eval-markdown/`。
- 本地改动：无；12 文件、151,776 bytes，逐文件与固定版本大小和 SHA256 一致。排除 Figma 子技能 19 文件以及根级安装、打包、基建和其他非本子技能文件；不把整仓 51 文件算作本次复制分母。
- 更新策略：用户本人（skills registry 维护者；U-024）在采用前、上游变化或维护计划到期时，用该包 `repo/files` 固定/当前树与 `git ls-remote` 手工比对。查询时点未发现更新，提交历史不可判定；入口失败保持 unknown/unavailable，不报“无更新”，不自动追 HEAD。

## design-tokens

- 上游项目／真实 URL：julianoczkowski/designer-skills，https://github.com/julianoczkowski/designer-skills 。
- 文件／段落：上游 `design-tokens/SKILL.md` 全文（上游目录无 `skills/` 前缀）；只提供设计 token 方法，实际项目值仍由 CSS／主题／Figma 变量原 owner 管理。
- 固定版本：`c259656c76d9758d7ead46b0d2f125cbe84f8665`。
- 许可：Apache-2.0；完整原 LICENSE 保留在本页末尾。原文件无独立版权声明，按原样保留；本地无指令改动。
- 本地路径：`skills/external/design-tokens/SKILL.md`。
- 本地改动：无；1 文件、7,067 bytes，SHA256 `951eb7680b1c096ebdff7cb9f1a3906ea08890afd01865512a2526b95b15da94`。ModelScope ui-designer 包装仅作来源交叉核对，不作为第二 active 来源。
- 更新策略：用户本人（skills registry 维护者；U-024）在采用前、上游变化或维护计划到期时，核固定 GitHub commit/tree/raw 与当前 refs，手工比较所选文件；查询失败保 unknown/unavailable，不自动追 HEAD。Apache 许可不推广到其他 ModelScope 子技能。

## 闭包与使用边界

28 个上游文件共 243,118 bytes，加本索引共 29 文件。范围来自固定版本树与已批准 P1 写入集逐文件交集：SDD 15＋markdown 子技能 12＋design-tokens 1；不是仅按数量选文件。每个复制件保原字节，含无末尾换行的原文件；不执行上游脚本。

固定版材料评分的已知限制：`b62e87f3f91868033106b21f6398f0fd6d3d2043` 的 `material-agent-readiness-eval-markdown/scripts/readiness-model.mjs:156–164,265–270,303–308` 未拒绝 `MISSING + maturity>0` 的矛盾输入；例如成熟度填4且其他判据满足时，缺核心层仍可能得到 `READY`。`MISSING` 算已观察是上游明定，缺陷在输入一致性，不能靠把它改成未观察掩盖。本任务只采用人读 `GUIDE` 准备方法，不执行 `AUDIT` 或上游评分脚本，不消费 `READY` 作为规范可用或验收通过的证明。

未来若启用 `AUDIT`，须由上游原 owner 修复该输入一致性缺陷，并以“缺核心层不可得到 `READY`”的负例验证后再采用；当前保留固定上游字节，不声称缺陷已修复或风险已接受。正式 finding：当前任务 `quality/reviews/2026-10-24-019-build-code-phase-p1.json` 的 codex/luna major；只读分析：`quality/evidence/2026-10-24-139-p1-ocr-readiness-finding-analysis.md`。P6 读取准备方法和采用段落，不等于已运行完整 `AUDIT`。

实际读者：`skills/project-norm-init/SKILL.md` 的视觉、分责与材料准备 owner，以及现役 `workflows/build-code/SKILL.md`、`workflows/make-decision/` 的 UI 规范来源读者（原 `workflows/build-plan/SKILL.md` 已退役，只读存于 `skills/legacy/2026-12-14-original/workflows/build-plan/SKILL.md`）。P1 提供离线副本与登记；入口切换由 P2 负责，本次不宣称已改入口。登记校验读者为 `tools/cli/check-skill-consistency.mjs`。当前查询与原始HTTP/refs见任务 `quality/evidence/2026-10-24-138-p1-current-update-check-supplement.md`；`quality/evidence/2026-10-24-108-external-update-check.md` 与 build-plan `2026-10-24-105-external-and-standards.md` §2 保留历史查询及原始返回缺失，新查询不作历史恢复。

删除条件：所有当前 reader 经独立核实已由获批替代来源承接，且来源维护者决定退役时，统一移除副本和同名登记；不得只删文件留下可用假象。更新失败保当前固定字节及真实失败，不自动覆盖、不新增定时器或第二 registry。

## design-tokens 原 Apache-2.0 LICENSE

以下为固定 commit 的根 LICENSE 原文，覆盖上述 design-tokens 副本；不覆盖另外两个包。

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright 2026 Julian Oczkowski

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

## C05 两路设计方法

逐件来源/固定版本/权利唯一回catalog的c05-ui-designer-*及c05-playbook-*；本节只导航。十一件已按本任务用户明确个人研究用途复制，五Apache保原文/本地适配和通知，另外六件保固定原文，source/target绑定见本任务180原件；不冒已获grant或用目录/数量代效果。现同目录两个skill-bundle只列实际资源。resolveSkillPackage允许显式family：name=ui-designer、bundle=skills/external/ui-designer/skill-bundle.json、path=该bundle内具名Markdown；playbook同理。resolver核family目录、所有父目录无symlink、bundle成员和contained regular-file，不扫描自动安装；正常作者仍按下列正文入口读取。build-plan/build-code现manifest显式声明两family，由现stage-skill-runtime与发行器复用同一resolver身份/成员边界；localPayload按原catalog真实path登记和既有dependency_closure承接，已声明同owner资源不当成另一个native技能，未声明/跨owner/穿越/链接仍拒绝。真实正常ROOT public release与临时沙盒npm/Git安装已有定向证明；host reader可读取安装根原字节，这不证明已安装工作流自动执行、方法质量或业务闭环。

UI Designer：design-brief供build-plan/原型取已定意图；information-architecture供区域/导航/增长；design-tokens供单owner值映射；frontend-design供实际组件；ui-interaction-states供状态/恢复；ui-accessibility-review供证据级和键盘/辅助技术边界；design-review供独立审查并实际读同一ui-copy-discipline。Playbook：00供spec的六层完整任务；02仅场景选型参考，当前非CloudAI故其专用模板选择不适用，不冒42模板已获得；09仅结构真歧义时比较必要变体，不强多稿；08供finding回源和修复建议，不冒UES/11评分实现。调用者先读本地实际全文，再在本任务记录具体输入/产物/适用或不适用理由。

外部目录/访谈/工具默认由当前已批准任务输入与隔离QA覆盖，文案只读ui-copy-discipline单一原文；具体源/版本/更新比较/错误沿catalog及任务原件，源站404不报无更新。

本次真实下游消费补充：任务原件168/169/170/173/174保三个完整输入及Figma十项/六概念/C02；217逐字读取新增六本地方法后给出状态转移、a11y证据级、六层规格、选择边界、三结构比较与issue回源。它们证明具名作者消费，不冒独立样本QA、用户接受或全项AC通过。
