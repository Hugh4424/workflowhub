#!/usr/bin/env node
// 由上下文包生成两个角色、三个实例的 brief（执行者、同源审查、异源）供主持人派发。这里只产出文字；
// 真实派发、真实回传和真实用户答复都在主持人那边发生，脚本不代跑。
import fs from 'node:fs';
import path from 'node:path';

const REQUIRED = [
  'name',
  'goal',
  'requirements',
  'evidence',
  'boundaries',
  'acceptance',
  'open_questions',
  'output_path',
  'upstream_evidence',
];


// 派发不许只给摘要：每条需求必须带「原件标题指针 + 一句意图」。
// 没有指针、指针用了行号、标题找不到，直接退出，不生成 brief。
// 不算哈希也不比对正文：这些文件一直在更新，写死任何一版都会立刻过期。
function normaliseRequirements(value) {
  if (!Array.isArray(value) || value.length === 0) {
    console.error('requirements 为空：派发至少需要一条带原件指针的需求');
    process.exit(1);
  }
  return value.map((item, index) => {
    if (typeof item === 'string') {
      console.error(`requirements[${index}] 只是摘要或裸字符串：必须给 {source, intent}；`
        + '没有原件指针就说不清执行者该去哪读原文，摘要不得派发');
      process.exit(1);
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      console.error(`requirements[${index}] 不是对象`);
      process.exit(1);
    }
    const missing = ['source', 'intent']
      .filter((key) => typeof item[key] !== 'string' || !item[key].trim());
    if (missing.length) {
      console.error(`requirements[${index}] 缺 ${missing.join('、')}：需求必须同时带原件标题指针与意图一句`);
      process.exit(1);
    }
    // 指针只认标题：md 的标题就是用来定位的。行号会随任何一次编辑漂移；
    // 哈希也一并去掉——这些文件一直在更新，写死的哈希永远过期，白花计算。
    const source = item.source.trim();
    const linePointer = /^[^#]+:\d+(?:-\d+)?$/.test(source)
      || /^[^#]+#L\d+(?:[-–]L?\d+)?$/i.test(source);
    if (linePointer) {
      console.error(`requirements[${index}] 用了行号指针：${source}；行号会漂，请改用标题指针（文件.md#标题）`);
      process.exit(1);
    }
    if (!/^[^#]+#[^\s].*$/.test(source)) {
      console.error(`requirements[${index}] 的 source 不是「文件.md#标题」形式的标题指针：${source}`);
      process.exit(1);
    }
    return { ...item, source };
  });
}

// 逐条核对：指针能读到文件，且那个标题真的存在。
// 只核「指得到」，不核「内容是什么」——内容是执行者自己去读的。

// 上游证据必须真的产生于上一步执行时，不是收口补录。
// 判法只认三件：文件能读、有 dispatch_id、有执行时的 observed_at。
// 补录件要么没有 dispatch_id，要么 observed_at 晚于它自称的派发时刻，两者都拒。
function verifyUpstreamEvidence(ref, repoRoot) {
  if (!ref || typeof ref !== 'string' || !ref.trim()) {
    console.error('upstream_evidence 为空：派发必须接上一步的真实证据');
    process.exit(1);
  }
  const abs = path.isAbsolute(ref) ? ref : path.resolve(repoRoot, ref);
  if (!fs.existsSync(abs)) {
    console.error(`upstream_evidence 读不到：${ref}；没有上一步证据就不派发，避免在断链上继续`);
    process.exit(1);
  }
  let body;
  try {
    body = fs.readFileSync(abs, 'utf8');
  } catch (error) {
    console.error(`upstream_evidence 不可读：${ref}：${error.message}`);
    process.exit(1);
  }
  if (!body.trim()) {
    console.error(`upstream_evidence 是空文件：${ref}；空文件不等于执行过`);
    process.exit(1);
  }
  const idMatch = /dispatch_id\s*[:：]\s*(\S+)/.exec(body);
  if (!idMatch) {
    console.error(`upstream_evidence 没有 dispatch_id：${ref}；没有派发标识多半是收口补录，不收`);
    process.exit(1);
  }
  const observedMatch = /observed_at\s*[:：]\s*(\S+)/.exec(body);
  if (!observedMatch) {
    console.error(`upstream_evidence 没有 observed_at：${ref}；没有执行时刻就分不清是执行还是补录`);
    process.exit(1);
  }
  const observed = Date.parse(observedMatch[1]);
  if (Number.isNaN(observed)) {
    console.error(`upstream_evidence 的 observed_at 不是时间：${observedMatch[1]}；${ref}`);
    process.exit(1);
  }
  const stat = fs.statSync(abs);
  if (observed < stat.mtimeMs - 24 * 60 * 60 * 1000) {
    console.error(`upstream_evidence 自称 ${observedMatch[1]} 却明显晚于写入：${ref}；补录件不收`);
    process.exit(1);
  }
  return { ref, dispatchId: idMatch[1], observedAt: observedMatch[1], abs };
}

function verifyRequirementOrigin(row, repoRoot) {
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT;
  const cut = row.source.indexOf('#');
  const rel = row.source.slice(0, cut);
  const wanted = row.source.slice(cut + 1).trim();
  // 材料根分工沿既有规则：quality/ 从认证任务根读，其余从工作树根读。
  const base = rel.startsWith('quality/') && taskRoot ? taskRoot : repoRoot;
  const abs = path.resolve(base, rel);
  let bytes;
  try { bytes = fs.readFileSync(abs); } catch (error) {
    console.error(`原件指针不可解析：${rel}（${error.message}）；给不出能读到的指针不得派发`);
    process.exit(1);
  }
  // 只核「这个标题在不在」。不算哈希、不比对正文、不看行数：
  // 这些文件一直在更新，写死任何一版都会立刻过期。
  const text = bytes.toString('utf8');
  const headings = text.split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/<[^>]+>/g, '').replace(/\s*#*\s*$/, '').trim());
  // 只认完整标题或具名锚。前缀匹配会把截断标题放过去（#U-03 命中 #U-030）。
  const hit = headings.some((heading) => heading === wanted)
    || text.includes(`<a id="${wanted}"`)
    || text.includes(`{#${wanted}}`);
  if (!hit) {
    console.error(`原件指针的标题不存在：${rel} 里找不到标题「${wanted}」；`
      + `现有标题：${headings.slice(0, 12).join(' / ')}${headings.length > 12 ? ' …' : ''}`);
    process.exit(1);
  }
  return { ...row, ref: row.source };
}

function renderRequirement(row) {
  // 只印编号、指针与意图。旧包的 raw 是另一种摘要，保留字段但不渲染。
  const out = [`### ${row.requirement_id ?? '需求'}`, ''];
  out.push(`- **去这里读原件**：\`${row.source}\``);
  out.push(`- **意图（是翻译，不是原文）**：${row.intent}`);
  out.push('');
  return out.join('\n');
}

const HANDOFF = `回传固定六项：任务；结论与状态；已做与未做；产物或原件引用（路径，或原件标题指针）；
失败与限制；下一消费者动作。不整份继承父会话，只拿本角色摘要与原件指针。`;

function usage(reason) {
  if (reason) console.error(reason);
  console.error('usage: node dispatch.mjs <package-context.json> [--out <dir>] [--check]');
  process.exit(2);
}

function list(value) {
  const items = Array.isArray(value) ? value : [value];
  return items.map((item) => `- ${item}`).join('\n');
}

function parseArgs(argv) {
  const positional = [];
  let outDir = null;
  let check = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out') {
      const next = argv[index + 1];
      if (next === undefined || next.startsWith('--')) {
        usage('--out 缺值：后面必须是输出目录，不能是另一个开关');
      }
      outDir = next;
      index += 1;
      continue;
    }
    if (arg === '--check') {
      check = true;
      continue;
    }
    if (arg.startsWith('--')) usage(`未知参数 ${arg}`);
    positional.push(arg);
  }
  if (positional.length === 0) usage('缺上下文包路径');
  if (positional.length > 1) usage(`多余位置参数：${positional.slice(1).join(' ')}；一次只读一个包`);
  if (check && outDir !== null) usage('--check 只核不写，不得与 --out 同用');
  return { ctxArg: positional[0], outDirArg: outDir, check };
}

function resolvePackagePath(arg) {
  const fromCwd = path.resolve(arg);
  if (fs.existsSync(fromCwd)) return fromCwd;
  const taskRoot = process.env.WORKFLOWHUB_TASK_ROOT;
  if (taskRoot) {
    const fromTask = path.resolve(taskRoot, arg);
    if (fs.existsSync(fromTask)) return fromTask;
  }
  console.error(`读不到上下文包：${arg}；先按 cwd 找，再按 WORKFLOWHUB_TASK_ROOT 找，都没有`);
  process.exit(2);
}

// 三份 brief 先在 outDir 之外的暂存目录写全，再整批发布；任一份失败不碰旧三份。
function publishBriefs(outDir, batch) {
  const parent = path.dirname(outDir);
  fs.mkdirSync(parent, { recursive: true });
  const stage = fs.mkdtempSync(path.join(parent, '.dispatch-'));
  const backup = path.join(stage, '.previous');
  const outDirExisted = fs.existsSync(outDir);
  let keepStage = false;
  try {
    for (const [name, body] of Object.entries(batch)) {
      fs.writeFileSync(path.join(stage, name), body);
    }
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(backup);
    const moved = [];
    const placed = [];
    try {
      for (const name of Object.keys(batch)) {
        const target = path.join(outDir, name);
        if (fs.existsSync(target)) {
          fs.renameSync(target, path.join(backup, name));
          moved.push(name);
        }
      }
      for (const name of Object.keys(batch)) {
        fs.renameSync(path.join(stage, name), path.join(outDir, name));
        placed.push(name);
      }
    } catch (error) {
      const rollbackErrors = [];
      for (const name of placed.reverse()) {
        try { fs.rmSync(path.join(outDir, name), { force: true }); }
        catch (rollbackError) { rollbackErrors.push(`删除新 ${name} 失败：${rollbackError.message}`); }
      }
      for (const name of moved) {
        try { fs.renameSync(path.join(backup, name), path.join(outDir, name)); }
        catch (rollbackError) { rollbackErrors.push(`恢复旧 ${name} 失败：${rollbackError.message}`); }
      }
      if (rollbackErrors.length) {
        keepStage = true;
        error.message = `${error.message}；回滚未完全成功（${rollbackErrors.join('；')}）；旧件备份保留在 ${stage}`;
      }
      throw error;
    }
  } catch (error) {
    if (!outDirExisted) {
      try { fs.rmdirSync(outDir); }
      catch { /* 目录可能已非空或回滚保留了备份；不掩盖原失败 */ }
    }
    throw error;
  } finally {
    // 回滚未完成时保留 stage 里的 .previous，不能删掉唯一的旧件备份。
    if (!keepStage) fs.rmSync(stage, { recursive: true, force: true });
  }
}

function main() {
  const { ctxArg, outDirArg, check } = parseArgs(process.argv.slice(2));
  const contextRef = resolvePackagePath(ctxArg);
  let ctx;
  try {
    ctx = JSON.parse(fs.readFileSync(contextRef, 'utf8'));
  } catch (error) {
    console.error(`读不到上下文包：${contextRef}：${error.message}`);
    process.exit(2);
  }
  if (!ctx || typeof ctx !== 'object') {
    console.error(`上下文包不是对象：${contextRef}`);
    process.exit(2);
  }
  const repoRoot = process.env.WORKFLOWHUB_REPO_ROOT || process.cwd();
  const missing = REQUIRED.filter((key) => !ctx[key] || (Array.isArray(ctx[key]) && ctx[key].length === 0));
  if (missing.length) {
    console.error(`missing context fields: ${missing.join(', ')}`);
    process.exit(1);
  }
  const header = `# ${ctx.name}\n\n- 上下文包：${contextRef}\n- 本包输出目录：${ctx.output_path}\n- 上下文模式：只读上面这一页加下列指针；不继承父会话，不读别的包材料。\n`;
  // 校验先于建目录：坏指针与坏上游证据不得留下空目录。
  const upstream = verifyUpstreamEvidence(ctx.upstream_evidence, repoRoot);
  const requirementRows = normaliseRequirements(ctx.requirements).map((row) => verifyRequirementOrigin(row, repoRoot));
  if (check) {
    console.log(JSON.stringify({
      ok: true,
      check: true,
      package: contextRef,
      upstream: { ref: upstream.ref, dispatch_id: upstream.dispatchId, observed_at: upstream.observedAt },
      requirements: requirementRows.map((row) => ({
        requirement_id: row.requirement_id ?? null,
        source: row.source,
        intent: row.intent,
        resolved: true,
      })),
      note: '只判文件读得到、标题在、指针里没有行号；内容以原件为准。',
    }, null, 2));
    return;
  }
  const outDir = outDirArg !== null ? path.resolve(outDirArg) : path.dirname(contextRef);
  const requirements = `## 本包要接的需求（原件标题指针 + 一句意图，逐条）\n\n${requirementRows.map(renderRequirement).join("\n")}\n\n按标题指针打开原件那一节读全文，再动手。意图是派发者的翻译，和原件冲突时以原件为准。\n`;
  const open = `## 开放问题与定的人\n\n${list(ctx.open_questions)}\n`;
  const acceptance = `## 验收四件（通过条件、失败条件、至少一个反例、证据）\n\n${list(ctx.acceptance)}\n`;

  const executor = `${header}
## 目标

${ctx.goal}

${requirements}
## 读什么

- 上一步证据：\`${upstream.ref}\`（dispatch_id ${upstream.dispatchId}，observed_at ${upstream.observedAt}）
  开工前先打开它；上一步判了未做或未取得的部分，本步不得假设已完成。

${list(ctx.evidence)}

## 边界

${list(ctx.boundaries)}

## 做什么

1. 做调研并给候选：内部看仓库与现有材料，外部看检索结果与正式文档；每条事实写「原件标题指针 + 结论」；确实要读位置时写括号里并标明会漂；至少 3 个方向不同的候选，至少 1 个结构性方案（改技能/加脚本/并行/复用现有机制），至少 1 个被否并写代价与适用条件。
2. 写影响面清单八类：直接改动、调用方/消费者、配置/权限/凭据、数据/合同/版本迁移、旧代码/开关/文档/测试的移除、测试/验收/监控、文档/页面/交接、跨包/跨阶段依赖；每类写改什么、迁什么、删什么、影响谁、证据、owner，不知道写 unknown 和谁补。
3. 收敛：选能解决问题的最小那条，写清适用预算与来源（每包最多 3 个实例，来源 decision-log.md 包十二与 \`skills/decision-maker/SKILL.md\` 的「并行规则」节）。调研阶段不给方案，收敛与写卡在同一份上下文内接着做。
4. 按 \`skills/decision-maker/templates/card.md\` 写十一格卡；每格第一句就是结论。
5. 配套与影响四项各写一句结论：配套调整、配套迁移、配套移除、影响范围；没有的写「无」和依据。
6. 验收写四件并带标签：「通过条件：」「失败条件：」「反例：」「证据：」；四项都要有真内容，失败条件要单独成条（不能只写在反例句里），不要把通过和失败塞进同一句。

${open}
${acceptance}
## 产物

- 研究原件：\`${ctx.output_path}/research.md\`；结尾列「读过的原件清单」。
- 卡：\`${ctx.output_path}/card.md\`。
- 两份原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <收到派发的时间>\`、\`designer: <你的角色名>\`；卡末机器段留空占位给主持人回填。

## 回什么

${HANDOFF}
`;

  const reviewer = `${header}
## 目标

unit=decision-maker：独立读这张卡，按 \`skills/wh-review/SKILL.md\` 的共用十一问与五项通用标准审一次，不改卡、不改任何文件。
共用问句与标准只在那份技能里；本派工单不复制第二套问句。
第一句只判所属包意图兑现了没有：差在哪、谁吃亏；只列字段、编号、齐备不算审过。

## 读什么

- 卡：\`${ctx.output_path}/card.md\`
- 意图翻译：\`intent_translation\`（由派发者在上下文包填写）；卡面差异读 \`skills/wh-review/contracts/unit-card.md\`
- 原文三件与六列指针：上下文包 \`${contextRef}\` 列出的指针
- 上下文包：${contextRef}
- 不给执行者的调研与设计原件：执行者派的调研、设计、自评与卡末指针都不是审查材料，也不作为核事实许可；要核事实就沿原文指针打开原始来源。
- 只读这一页、意图翻译、指针指向的原件与卡面合同；需要翻卡外材料才答得出，按答不出算。

## 边界

${list(ctx.boundaries)}

## 做什么

1. 冷读与对抗按共用十一问逐条作答：每条写原话答复；答不出写清缺哪份材料、谁补。
2. 本单元四件重点：这张卡服务哪条意图、边界与验法是否说清、有没有一条被否替代与代价、验收四件能否判真假。
3. findings 分阻塞与建议，阻塞项写清回给谁；结果卡六项随原件交付。
4. 原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <时间>\`、\`reviewer: <你的角色名>\`、\`designer: <卡末的设计者>\`、\`reviewed_card_sha256: <node skills/decision-maker/scripts/validate-card.mjs <card.md> --version 的输出>\`。

${open}
${acceptance}
## 产物

- \`${ctx.output_path}/cold-read.md\`：十一问里偏冷读的那几条原答 + 上面五行机器行。
- \`${ctx.output_path}/adversarial.md\`：十一问里偏对抗的那几条原答、阻塞项 + 上面五行机器行。

机器只判形状（问号齐不齐、卡版本对不对、身份是否不同人），审查质量是否够、方案是否成立，归人读。

## 回什么

${HANDOFF}
`;

  const heterologous = `${header}
## 目标

独立判同一卡节有没有被同源漏掉，只给独立结论与两来源异同；不改卡、不改任何文件。

## 读什么

- 卡：\`${ctx.output_path}/card.md\`
- 上下文包：${contextRef}
- 只读同一卡节与原文；不读同源发现（\`cold-read.md\`、\`adversarial.md\`），不继承同源或写作上下文。

## 边界

${list(ctx.boundaries)}

## 做什么

1. 独立结论：卡里的角色、原件、读者与失败验收和原文逐项对得上吗，哪一项被降级成流程、字段或口号。
2. 两来源异同：写清你用的来源家族（不同来源家族，不是同家族换 provider 键），并写出若与同源结论不同会不同在哪；同源原件由派发者收齐后对照，你不读。
3. 原件开头写 \`agent: <你的子代理名>\`、\`dispatched_at: <时间>\`、\`reviewer: <你的角色名>\`、\`designer: <卡末的设计者>\`、\`reviewed_card_sha256: <node skills/decision-maker/scripts/validate-card.mjs <card.md> --version 的输出>\`。

## 产物

- \`${ctx.output_path}/heterologous.md\`：独立结论、两来源异同 + 上面五行机器行。

## 回什么

${HANDOFF}
`;

  const files = {
    executor: path.join(outDir, 'executor-brief.md'),
    reviewer: path.join(outDir, 'reviewer-brief.md'),
    heterologous: path.join(outDir, 'heterologous-brief.md'),
  };
  try {
    publishBriefs(outDir, {
      'executor-brief.md': executor,
      'reviewer-brief.md': reviewer,
      'heterologous-brief.md': heterologous,
    });
  } catch (error) {
    console.error(`写 brief 失败：${error.message}`);
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, files }, null, 2));
}

main();
