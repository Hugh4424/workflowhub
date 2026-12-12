# GLOSSARY.md Format

## Structure

```md
# {Context Name}

{One or two sentence description of what this context is and why it exists.}

## Language

**Order**:
{A concise description of the term}
_Avoid_: Purchase, transaction

**Invoice**:
A request for payment sent to a customer after delivery.
_Avoid_: Bill, payment request

**Customer**:
A person or organization that places orders.
_Avoid_: Client, buyer, account

## Relationships

- An **Order** produces one or more **Invoices**
- An **Invoice** belongs to exactly one **Customer**

## Example dialogue

> **Dev:** "When a **Customer** places an **Order**, do we create the **Invoice** immediately?"
> **Domain expert:** "No — an **Invoice** is only generated once a **Fulfillment** is confirmed."

## Flagged ambiguities

- "account" was used to mean both **Customer** and **User** — resolved: these are distinct concepts.
```

## Rules

### 可复制词条模板

新建词条，或实质改到旧词条的定义、作用域、边界、关系、来源指针、owner、状态时，照下面整块填；未改到的旧词条保留原格式可读。模板示例对象是项目真实词条[捕获输出复用](../../GLOSSARY.md#capture-output-reuse)，只示范字段，不是该词的定义正本。

```md
<a id="<term-slug>"></a>
**<术语>**（`<term-slug>`）：<一句业务定义；说它是什么，不说怎么实现。>
- **作用域**：<所属业务上下文或模块；同名不同域必须分开写>
- **边界**：<管什么、不管什么；与相邻概念的分界>
- **关系**：<与哪些术语有基数关系；没有就写「无」并给理由>
- **业务不变量**：<始终成立、失败即错的业务条件>
- **指向**：<规则、合同或模块卡的可打开指针；只放指针，不抄正文>
- **owner**：<领域负责人角色>
- **最近核对**：<YYYY-MM-DD，依据或原件>
- **状态**：<已接入 / changed / no-change / 待确认 之一>
_Avoid_: <别名或近义词>
```

- **Adopt the block on first write.** 新增词第一次写入就填齐；存量词在本次实际改到它时接入同一模板并保留原词名。已接入模板的词条一直被检查；未改到的旧词条不因整表升级而失败。结构检查从本模板读必填项，缺字段时点名该词与字段；同域重名与词内断链分别报告。模板与实例同时漏掉同一字段时机器会放过，交独立读者按原需求判。

- **Update resolved terms inline.** Talk、研究、Grill、写稿和确认中，按实际来源定位唯一上下文 owner；领域术语、含义或边界确有变化时，就地最小写入并读回，不延迟成批量更新。逐本次已解决项返回实际变化引用；已有定义一致或没有术语变化时，返回 `no-change` 及事实依据，不能只写“已检查”。未解含义或归属等待真实答复，暂停依赖该答复的写入。结果沿调用方既有结束事实返回，不新建术语台账。
- **Route each change to its single write site.** 词义、作用域或边界变化归该业务上下文领域负责人，改 `GLOSSARY.md` 当前词条；无引用且已失效才删旧词，替代词可用才退旧指针。模块用法、入口或合同变化归模块 owner，同批改原卡。项目导航或索引变化归项目规范负责人，在现行卡增减的同批核对；归档只保历史入口，不承担现行职责。工程规则变化归专业事实负责人，改域表指向的原规范，精确约定由代码合同 owner 就地修，当前调用者切换后才退旧约定。任一层缺失时点名缺哪一层和它的 owner，不拿另一层的正确内容代写。
- **Use domain language.** 只收领域专家会使用的概念、含义、边界和避免同义词；class/module/API 等实现细节留在原 owner，术语表不充当 spec 或 scratchpad。
- **Be opinionated.** When multiple words exist for the same concept, pick the best one and list the others under `_Avoid_`.
- **Flag conflicts explicitly.** If a term is used ambiguously, call it out in "Flagged ambiguities" with a clear resolution.
- **Keep definitions tight.** One sentence max. Define what it IS, not what it does.
- **Show relationships.** Use bold term names and express cardinality where obvious.
- **Only include terms specific to this project's context.** General programming concepts (timeouts, error types, utility patterns) don't belong even if the project uses them extensively. Before adding a term, ask: is this a concept unique to this context, or a general programming concept? Only the former belongs.
- **Group terms under subheadings** when natural clusters emerge. If all terms belong to a single cohesive area, a flat list is fine.
- **Write an example dialogue.** A conversation between a dev and a domain expert that demonstrates how the terms interact naturally and clarifies boundaries between related concepts.

## Single vs multi-context repos

**Single context (most repos):** One `GLOSSARY.md` at the repo root.

**Multiple contexts:** A `GLOSSARY-MAP.md` at the repo root lists the contexts, where they live, and how they relate to each other:

```md
# Glossary Map

## Contexts

- [Ordering](./src/ordering/GLOSSARY.md) — receives and tracks customer orders
- [Billing](./src/billing/GLOSSARY.md) — generates invoices and processes payments
- [Fulfillment](./src/fulfillment/GLOSSARY.md) — manages warehouse picking and shipping

## Relationships

- **Ordering → Fulfillment**: Ordering emits `OrderPlaced` events; Fulfillment consumes them to start picking
- **Fulfillment → Billing**: Fulfillment emits `ShipmentDispatched` events; Billing consumes them to generate invoices
- **Ordering ↔ Billing**: Shared types for `CustomerId` and `Money`
```

Use the actual domain boundaries, not the number of directories or instances, to choose the structure. A map is optional and has one location authority; each term belongs to its relevant context glossary, not a duplicate root truth.

The skill infers which structure applies:

- Determine the number of contexts from confirmed domain boundaries first; an existing root glossary or an absent map does not establish a single context.
- For a confirmed single context, update the root `GLOSSARY.md`, or create it lazily only when the first real term is resolved and there is content to write.
- For confirmed multiple contexts, read an existing `GLOSSARY-MAP.md` to locate the relevant glossary and verify each context's unique location, ownership and relationships. If no map exists, confirm those locations first; create the unique map lazily only when there is real content.

When the topic's context, owner or glossary location is unclear, ask the real owner and pause the dependent write until a real answer resolves it. File existence locates confirmed documentation; it never determines the number of contexts or justifies a fallback root glossary. With no resolved term, leave the glossary absent rather than creating an empty file.
