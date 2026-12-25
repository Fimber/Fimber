const e=`---
title: "AI agent memory: 4 long-term approaches compared in code"
summary: "I ran one customer conversation through chat replay, a keyed store, Mem0 and Graphiti to see what each agent memory does when a fact changes."
date: 2026-12-23
tags: [AI Agents, Agent Memory, Mem0, Graphiti, LangGraph, Python]
---
A customer moves from your Pro plan to Enterprise. Two weeks later they ask your support agent about their limits, and it quotes the Pro ones. The memory store holds both plans, and nothing in the prompt says which is current.

Long-term memory for an AI agent is a store outside the model that keeps facts between sessions and adds the relevant ones to the next prompt. Use a keyed store when you know the fields in advance, a memory layer such as Mem0 when you don't, and a temporal graph such as Graphiti when the agent must know what was true on an earlier date.

I ran one conversation through all three, plus a replay of the chat history, to see what each does when a fact changes.

Two results matter even if you've already picked a tool. After I deleted a customer from Mem0, it still sent her old messages to the model, and when a small real model did the extraction, all three tools stored details she never gave.

## How the four approaches did

Ada starts on Pro on 7 September and moves to Enterprise on 19 October. I asked each store for her plan now and her plan in September.

![Timeline of Ada moving from Pro on 7 September to Enterprise on 19 October. Full replay holds both messages. The keyed store holds only Enterprise. Mem0 holds Pro with no end date and Enterprise. Graphiti holds Pro, ended 19 October, and Enterprise.](/images/blog/agent-memory-timeline.webp)

*Mem0 is the only store that leaves both plans open. Graphiti gives the old one an end date.*

| Approach | Plan now | Plan in September | Tokens added to the prompt |
| --- | --- | --- | --- |
| Full history replay | Both plans, in date order | Both plans, in date order | 168 |
| Keyed store (LangGraph) | Enterprise | Lost | 56 |
| Memory layer (Mem0) | Both plans, Enterprise ranked first | Both plans, Enterprise ranked first | 89 |
| Temporal graph (Graphiti) | Enterprise, marked current | Pro, marked as ended on 19 October | 95 |

I replaced the extraction model with a small local server that returns fixed answers. Every tool stored the same facts, so the differences come from the stores.

The scripts and results are in [this GitHub repo](https://github.com/Fimber/ai-memory-benchmark-article). You can rerun them without an API key.

This is one short conversation, and fixed answers never miss a fact. I also ran it with a small real model. Those results follow the Graphiti section. The search scores in the Mem0 section come from spaCy word vectors, so your ranking will differ.

Mem0 is a former client and paid me for four articles in 2026. It didn't pay for this one or see it before publication.

## The conversation I tested

Ada has three sessions. A second user, Bola, is on the Starter plan, so I could check that one customer's facts never reach another.

\`\`\`python
SESSIONS = [
    ("ada", "2026-09-07T09:00:00+00:00", [
        ("user", "Hi, we're on the Pro plan and we deploy to eu-west."),
        ("assistant", "Thanks, Ada. How should we reach you about incidents?"),
        ("user", "Email me. I never check Slack."),
    ]),
    ("ada", "2026-09-28T14:30:00+00:00", [
        ("user", "Our Node.js 22 builds keep failing with exit code 137."),
        ("assistant", "Exit code 137 usually means the build ran out of memory. Try a larger build machine."),
        ("user", "That fixed it, thanks."),
    ]),
    ("bola", "2026-10-05T11:00:00+00:00", [
        ("user", "Hello, my team is on the Starter plan."),
    ]),
    ("ada", "2026-10-19T08:15:00+00:00", [
        ("user", "We moved to the Enterprise plan this morning."),
        ("assistant", "Welcome to Enterprise, Ada."),
    ]),
]
\`\`\`

I used Python 3.12, langgraph 1.3.6, mem0ai 2.2.1 and graphiti-core 1.0.1.

The snippets below leave out setup. Before they run, LangGraph needs \`store.setup()\` to create its tables, and Graphiti needs a database driver, an embedder and a model client.

## Replay the full history

I started with no memory tool, so I had something to compare the others against. I put every past message into the prompt with its date:

\`\`\`python
def context(user):
    return "\\n".join(f"[{when[:10]}] {role}: {text}"
                     for who, when, messages in SESSIONS if who == user
                     for role, text in messages)
\`\`\`

I added the date because "this morning" in Ada's last message means nothing without it. With dates, the prompt can answer both plan questions:

\`\`\`text
[2026-09-07] user: Hi, we're on the Pro plan and we deploy to eu-west.
...
[2026-10-19] user: We moved to the Enterprise plan this morning.
\`\`\`

Ada's three sessions take 168 tokens. When I repeated her second session until she had 10, the prompt reached 651 tokens. At 100 sessions it was 6,861, and you pay for all of them on every question.

I'd start here if your users have a few short sessions. Keep the dated messages, and you can build the other three from them later.

## Overwrite facts in a keyed store

Next I gave each fact a fixed name. A support agent needs a customer's plan, region, contact method and runtime, so I described those four fields and had the model fill in whatever the customer mentioned:

\`\`\`python
class ProfileUpdate(BaseModel):
    plan: str | None = None
    region: str | None = None
    contact: str | None = None
    runtime: str | None = None

def remember(user, when, messages):
    transcript = "\\n".join(f"{role}: {text}" for role, text in messages)
    reply = client.chat.completions.parse(
        model="gpt-4o-mini",
        messages=[{"role": "system", "content": PROMPT}, {"role": "user", "content": transcript}],
        response_format=ProfileUpdate,
    )
    for field, value in reply.choices[0].message.parsed.model_dump(exclude_none=True).items():
        store.put(("users", user), field, {"value": value, "said_at": when[:10]})
\`\`\`

The \`store\` is LangGraph's \`SqliteStore\`. I put the user ID in the namespace and the field name in the key, so when Ada changes plan, the second \`put\` replaces the first. I passed \`exclude_none=True\` because her second session never mentions a region. Without it, that session would have replaced \`eu-west\` with nothing.

Ada's plan after her first and last sessions:

\`\`\`text
2026-09-07  {'value': 'Pro', 'said_at': '2026-09-07'}
2026-10-19  {'value': 'Enterprise', 'said_at': '2026-10-19'}
\`\`\`

The prompt now names one plan, and her whole profile takes 56 tokens. Pro is gone, so the agent can't explain a September invoice. If you need the old value, append each change to a separate table before you call \`put\`.

The other limit is the field list. Had Ada mentioned a compliance deadline, this code would have dropped it.

## Let Mem0 extract the facts

With Mem0 I wrote no field list. I passed it the messages, and its prompt decided which facts to keep. I ran the open source library with a local Qdrant database, and saved the session date with each fact:

\`\`\`python
for user, when, messages in SESSIONS:
    memory.add(
        [{"role": role, "content": text} for role, text in messages],
        user_id=user,
        metadata={"said_at": when[:10]},
    )

hits = memory.search("Which plan is Ada's team on?", filters={"user_id": "ada"})["results"]
\`\`\`

The search returned all five of Ada's facts, with both plans at the top:

\`\`\`text
0.952  Ada's team is on the Enterprise plan  2026-10-19
0.948  Ada's team is on the Pro plan  2026-09-07
0.841  Ada's team builds with Node.js 22  2026-09-28
0.746  Ada's team deploys to eu-west  2026-09-07
0.740  Ada wants incident updates by email  2026-09-07
\`\`\`

The gap between the two plans is 0.004. When I asked about September, Enterprise still ranked first.

Older versions could update or delete a memory when a new fact contradicted it. The current library [only adds](https://docs.mem0.ai/migration/oss-v2-to-v3), and leaves it to search to rank the current fact higher. Guides written before version 2.0, including my own early Mem0 work, describe the old behavior.

Two changes to my code made the results usable:

- **Save the date yourself.** Mem0 set \`created_at\` to the day I ran the script, because \`add()\` accepts a \`timestamp\` only on the hosted platform. My \`said_at\` field is the only record of when Ada spoke. Put it in the prompt beside each fact.
- **Filter every search by user.** \`search()\` rejects a top-level \`user_id\`, so it goes inside \`filters\`. With the filter set, Bola's search returned only the Starter plan. The same rule applies to any [permission check](https://fimberelemuwa.com/blog/post-rbac-react). Do it on the server, from the logged-in session.

Mem0 sent the model 30,993 prompt tokens to store four short sessions, or about 7,700 for each. Much of that is fixed instructions, so check whether your provider discounts repeated prompts.

![Bar chart of prompt tokens sent to store four sessions. Keyed store: 248 tokens in 4 calls. Graphiti: 21,047 tokens in 19 calls. Mem0: 30,993 tokens in 4 calls.](/images/blog/agent-memory-tokens.webp)

*What each tool sent to the extraction model in one run. The replay approach sends nothing, because it extracts nothing.*

## Track dates with Graphiti

Graphiti, from the company behind Zep, stores facts as links in a graph and gives each one a start and an end date. It needs a graph database. For this test I used FalkorDB Lite, which installs with pip and needs no separate server. It would not install on Windows, so I used Relate, another embedded database, for the real-model run below.

\`\`\`python
await graphiti.add_episode(
    name=f"{user} {when[:10]}",
    episode_body="\\n".join(f"{role}: {text}" for role, text in messages),
    source_description="support chat",
    reference_time=datetime.fromisoformat(when),
    group_id=user,
)
\`\`\`

I passed the session date as \`reference_time\`, because Graphiti dates new facts from it. \`group_id\` keeps Ada and Bola in separate graphs.

After the October session, a search returned all five of Ada's facts. These two were about her plan:

\`\`\`text
Ada's team is on the Enterprise plan (2026-10-19 to now)
Ada's team is on the Pro plan (2026-09-07 to 2026-10-19)
\`\`\`

Graphiti kept the old fact and [closed its date range](https://github.com/getzep/graphiti). Search returns both, so I filtered them by date before building the prompt:

\`\`\`python
def true_on(edges, day):
    return [e for e in edges
            if (e.valid_at is None or e.valid_at <= day)
            and (e.invalid_at is None or e.invalid_at > day)]
\`\`\`

I passed \`day\` as \`datetime(2026, 9, 15, tzinfo=timezone.utc)\`. Graphiti's dates carry a time zone, and Python raises a \`TypeError\` if you compare them with a date that has none.

This returned Pro for 15 September and Enterprise for 23 December. No other approach recorded when each plan started and ended.

### What happens when the model gets it wrong

A model decides whether two facts contradict each other, so I changed my fixed answers to make two mistakes:

| Mistake | Plans marked as current |
| --- | --- |
| The model misses the contradiction | Pro and Enterprise |
| The model flags it but returns no dates | Pro and Enterprise |

Graphiti compares dates before it closes a fact, so an undated fact ends nothing. Neither run raised an error. I'd add a test that changes one fact and checks that the old one has an end date.

Graphiti made between 17 and 19 model calls to store the four sessions, depending on the run. Mem0 and the keyed store made four each. Graphiti skips some steps, such as duplicate checks and summaries, when it can.

## What a small real model answered

For the second run, I replaced the fixed answers with Qwen2.5-1.5B-Instruct and the word vectors with bge-small-en-v1.5, both on my computer. The 3B version of Qwen would not load on it. The 1.5B model extracted the facts and answered the questions. I asked each plan question five times per approach, and the model had to pick Starter, Pro, Enterprise or unknown.

| Approach | Plan now | Plan in September | Correct answers | Tokens added |
| --- | --- | --- | --- | --- |
| Full history replay | Enterprise | Pro | 10 of 10 | 169 |
| Keyed store | Enterprise | Enterprise (wrong) | 5 of 10 | 54 |
| Mem0 | Enterprise | Pro | 10 of 10 | 156 |
| Graphiti | Enterprise | Unknown | 5 of 10 | 70 |

I counted these tokens with the cl100k_base tokenizer and the first run with o200k_base, so ignore small differences between the two tables.

The two scores of 5 have different causes. The keyed store had overwritten Pro, so the model answered Enterprise for September, which is worse than saying it didn't know.

With Graphiti, the model never extracted Ada's Pro plan from the September session, so the graph had nothing to put an end date on. With the fixed answers, Graphiti got this question right. I'd check what your model extracts before you judge the graph.

I replayed that session to read the raw reply. The model had returned one fact, trimmed here to the main fields:

\`\`\`json
{
  "source_entity_name": "user",
  "target_entity_name": "Ada",
  "relation_type": "DEPLOYED_TO",
  "fact": "deployments to eu-west",
  "valid_at": "2026-09-07T09:00:00Z"
}
\`\`\`

Graphiti still had the answer. It keeps each original message as an episode, and Ada's first message still names the Pro plan. By default, \`search()\` returns only the extracted facts. Ask for both when a missed fact would matter:

\`\`\`python
found = await graphiti.search(question, group_ids=["ada"], scope=["edges", "episodes"])
messages = [(e.valid_at.date(), e.content) for e in found.episodes]
\`\`\`

With the Pro fact missing from the graph, this search returned the dated 7 September message. It returns whole conversations, so it adds more tokens.

Mem0 ranked Enterprise first for the September question again. The model still answered Pro all five times, using the date saved with each fact. Mem0 never stored Bola's Starter plan, so her search came back empty.

### The scores hide invented details

I also read what each tool had stored. All three held something Ada never said:

- **Keyed store.** It dated her Node.js runtime 7 September, three weeks before she mentioned it, and dropped the version number. It also saved her contact method again on 19 October, when she hadn't raised it.
- **Mem0.** One memory said she resolved her deployment problem "by reaching out via email". A larger build machine fixed it.
- **Graphiti.** It recorded Node.js 22 as deployed to eu-west on 7 September. Ada first named that version on 28 September.

![Three errors compared with the conversation. The keyed store dated Node.js 7 September and lost the version. Mem0 said Ada fixed a deployment problem by reaching out via email. Graphiti dated Node.js 22 to 7 September, three weeks early.](/images/blog/agent-memory-invented.webp)

*One error from each tool, beside what Ada and the agent said.*

Mem0 scored 10 of 10 with that false memory in its prompt, because I only asked about plans. \`exclude_none\` doesn't help here either, since it skips empty values and saves invented ones. I'd check that each extracted value appears in the transcript before saving it.

I asked the questions at a temperature of 0.7, and each approach still gave the same answer all five times. The extraction ran at 0 for Graphiti and the keyed store, and 0.1 for Mem0. This is still two questions answered by one small model. A larger model may extract more.

## Delete a user, then check the database

I deleted Ada from each store, searched for her, then looked inside the database. The keyed store and Graphiti had nothing left, and Bola's facts were untouched.

Mem0's search came back empty too. Its history database still held her data:

\`\`\`text
after delete_all(): [] | 8 chat messages, 10 history rows
\`\`\`

Mem0 keeps a second database, by default at \`~/.mem0/history.db\`. It holds each user's last 10 messages word for word, plus a log of every fact added or deleted. \`delete_all(user_id="ada")\` clears the search index and leaves both tables alone.

![Rows of the Mem0 messages table after delete_all for Ada. All eight of her chat messages are still stored, along with one message from Bola.](/images/blog/agent-memory-history.webp)

*The messages table after the delete, with the rows laid out for reading.*

Mem0 also reuses those messages. I added one new message for Ada after deleting her, and the prompt Mem0 sent for extraction included "we're on the Pro plan" from September.

![Diagram showing that delete_all clears the Mem0 search index but never reaches history.db, whose eight messages then appear in the next extraction prompt for Ada.](/images/blog/agent-memory-leak.webp)

*The path her September message took back to the model.*

This function also clears those two tables for one user:

\`\`\`python
def forget(user):
    ids = [m["id"] for m in memory.get_all(filters={"user_id": user}, top_k=10_000)["results"]]
    memory.delete_all(user_id=user)
    with sqlite3.connect(HISTORY) as db:
        db.execute("DELETE FROM messages WHERE session_scope = ?", (f"user_id={user}",))
        db.executemany("DELETE FROM history WHERE memory_id = ?", [(i,) for i in ids])
\`\`\`

I collect the memory IDs first because the history table has no user column. After \`forget("ada")\`, both tables had no rows for her, and the next extraction prompt contained none of her old messages. It misses log rows for any memory you deleted before calling it. It also relies on table names inside version 2.2.1, so test it again when you upgrade.

If you keep raw transcripts, delete those too.

## Which one to choose

| Choose | When | Look elsewhere if |
| --- | --- | --- |
| Full history replay | Users have a few short sessions | Prompts keep growing with every visit |
| Keyed store | You can list the fields your agent needs | You need old values, or facts you can't predict |
| Mem0 | Facts are open-ended and you can add dates to them | Two versions of a fact in one prompt would cause harm |
| Graphiti | The agent must answer questions about the past | You can't afford several model calls for each write |

For the support agent in this test, I'd use the keyed store for the plan, region and contact method, with a table of past plans beside it. I'd add Mem0 only for the details that don't fit a field.

I left out Letta, where the agent edits its own memory, because my fixed answers would have made those edits for it.

Before you commit, write one test: store a fact, change it, and read back everything your agent would see. That test catches the bug this article opened with.

I write tutorials and comparisons like this for AI infrastructure companies. If you have a tool that developers struggle to evaluate, [tell me what it does](https://fimberelemuwa.com).
`;export{e as default};