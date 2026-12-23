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
`,t=`---
title: "How to get cited by ChatGPT, for developer tools"
summary: "I ran 20 developer tool prompts in ChatGPT on two days and logged all 142 sources. Here's what got cited, and how to get your docs on the list."
date: 2026-12-23
tags: [AI Search, ChatGPT, SEO, GEO, Developer Tools, Documentation]
---
In 2024 I wrote about Axiomatics alternatives for a company that sells an authorization tool. On 12 December 2026 I asked ChatGPT for the best ones. The answer didn't name the company or link to it, so I assumed ChatGPT had ignored my article.

I'd missed the source list, which ChatGPT keeps in a menu under the answer. On 22 December I asked again, opened the list and found my article among eight sources. About 20 minutes later I asked in a new chat, and my article was gone. Half of the six sources now came from one competitor, Cerbos. The next morning my article was still missing.

One check had given me the wrong answer. So I ran 20 prompts about developer tools on two days, logged all 142 sources, tested what crawlers receive from docs pages, and checked 50 READMEs. Here's how to get cited by ChatGPT when you sell a developer tool, in the order I'd work:

1. Let OAI-SearchBot crawl your site and docs subdomain.
2. Put every word of your docs in the raw HTML, including closed tabs.
3. Publish a comparison page for each rival and a docs page for each task and error.
4. Repeat your test prompts on different days and open the source list every time.

None of this guarantees a citation. Each step removes one reason for ChatGPT to skip you.

## What ChatGPT cited over two days

I picked authorization tools because I've written about them and know the products. I wrote five prompts of each type: which tool to use, how to do a task, how two options compare, and how to fix an error. On 22 and 23 December 2026 I ran all 20 in ChatGPT, logged out with search on, and recorded every listed source.

![Bar chart of 142 ChatGPT sources by question type over two days. Which tool: 22 vendor comparison pages, 8 docs and GitHub, 10 other. Comparison: 6, 34 and 19. How to: 0, 18 and 8. Error: 0, 14 and 3.](/images/blog/chatgpt-sources-by-question-type.svg)

*Sources ChatGPT listed over both days. Everything else includes other vendor pages, OWASP, NIST and third-party sites.*

Five things stood out:

- **Vendors' comparison pages won the "which tool" questions.** They made up 22 of the 40 sources. For Permit.io alternatives, ChatGPT cited Cerbos's comparisons page on both days, and both answers put Cerbos first.
- **Docs won the how-to and error questions.** 32 of the 43 sources were docs pages or files in a tool's GitHub repository. Eight of the rest were OWASP security guides.
- **An exact error title worked on both days.** I asked about OPA's \`rego_unsafe_var_error\`, and each day one of the two sources was a docs page with that error in its title.
- **Docs pages came back more often than comparison pages.** ChatGPT listed sources on both days for 14 prompts. For those, 14 of the 24 day-one docs pages returned on day two, against 5 of the 17 comparison pages.
- **Reddit, Stack Overflow and G2 never appeared.**

GitHub supplied 14 of the 142 sources. In [a study by TopCited](https://topcited.ai/blog/websites-chatgpt-cites-most-explained), which sells AI visibility tools, github.com took 75.8% of citations across 16 questions about MCP servers and agent tools. Test your own category before you copy anyone's strategy, mine included.

My test covers one category from one location, with one run per prompt per day. Seven of the 40 answers came without a source list.

## Check that OAI-SearchBot can reach your site

OpenAI [documents separate crawlers](https://developers.openai.com/api/docs/bots) for search and training. OAI-SearchBot decides whether you can appear in ChatGPT search answers. GPTBot collects training data. ChatGPT-User opens a page when a person's request calls for it, and OpenAI says robots.txt may not apply to those visits.

I allow all three by name in my robots.txt. If your legal team wants to stay out of training data, this keeps you in search:

\`\`\`
User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /
\`\`\`

OpenAI says changes take about 24 hours to reach its search systems.

Check two more places:

- **Your docs subdomain.** \`example.com/robots.txt\` has no effect on \`docs.example.com\`. If a hosted platform serves your docs, open that subdomain's robots.txt and read what the platform put there.
- **Your CDN.** A firewall rule can refuse a crawler that robots.txt allows.

For the CDN, I'd trust the server logs over a test request with OAI-SearchBot's name in the user agent. A CDN that verifies IP addresses can block that fake request and still let the real crawler through. This command reads an Nginx or Apache log in the combined format:

\`\`\`bash
grep "OAI-SearchBot" access.log | awk '{print $9}' | sort | uniq -c
\`\`\`

The \`grep\` keeps the crawler's lines. In the combined format, the ninth field is the HTTP status code, so \`awk\` pulls out that column, and \`sort | uniq -c\` counts each code. A 403 means something is refusing the crawler. If the command prints nothing, I'd check the CDN's firewall log next, because a request blocked there never reaches the server.

Anyone can use a crawler's name, so match the IP addresses against [OpenAI's published list](https://openai.com/searchbot.json) before you act on the counts.

### Clean up duplicate and outdated pages

My source lists showed two problems I hadn't expected:

- **Deployment URLs.** ChatGPT cited \`cerbos-website.vercel.app\`, \`openpolicyagent.netlify.app\` and \`www-webflow.osohq.com\`, which look like hosting copies of the real sites. Open your own Vercel, Netlify or Webflow address. If it loads your site, redirect it to your domain.
- **Old docs versions.** For a Keycloak 403 error, ChatGPT cited the docs for version 21.0.2 beside those for 26.1.5 on day one, then the latest docs on day two. Link to the current version at the top of every old page, and set the canonical URL to the current page where the content matches.

## Check that your docs exist without JavaScript

I write about rendering for Prerender.io, which sells a fix for this problem, so I ran these tests with free tools.

### Test 1: a docs page with language tabs

I built a one-page doc for an invented tool called Queuekit, using React 19.3.1 and Vite 8.4.5. It explains an error and has Python and Node.js tabs. I wrote the tabs with a common React pattern:

\`\`\`jsx
{tab === 'python' && <pre>pip install queuekit</pre>}
{tab === 'node' && <pre>npm install queuekit</pre>}
\`\`\`

I built the page twice. The first build renders in the browser, which is Vite's default. When I fetched it with curl, the whole body was this:

\`\`\`html
<div id="root"></div>
\`\`\`

For the second build, I added a script that writes the page into the HTML before deployment. The error text and the Python command appeared, and the Node.js command was still missing. The \`&&\` in my code tells React to create the Node.js block only after someone clicks that tab, and nobody clicks during a build.

I changed the tabs so both blocks always exist and the browser hides the closed one:

\`\`\`jsx
<pre hidden={tab !== 'python'}>pip install queuekit</pre>
<pre hidden={tab !== 'node'}>npm install queuekit</pre>
\`\`\`

That put all three phrases in the HTML:

| Phrase I searched for | Browser-rendered | Prerendered | Prerendered, tabs fixed |
| --- | --- | --- | --- |
| queue is full | Missing | Found | Found |
| pip install queuekit | Missing | Found | Found |
| npm install queuekit | Missing | Missing | Found |

### Test 2: a page Next.js calls static

Next.js renders pages on the server by default, so I looked for a way content could still go missing. I put a plan limit, "10,000 jobs a month", in a component loaded with \`ssr: false\`. Developers use that setting for widgets that only work in a browser:

\`\`\`jsx
const Pricing = dynamic(() => import('./Pricing'), { ssr: false })
\`\`\`

Next.js 16.5.3 finished the build and labelled the page "prerendered as static content". The heading and first paragraph were in the HTML. Where the limit should have been, I got this:

\`\`\`html
<template data-dgst=""></template>
\`\`\`

The build log gave no warning. If your pricing table, limits or code samples load this way, a crawler that skips JavaScript never sees them.

### Run the check on your own docs

\`\`\`bash
curl -sL https://docs.example.com/your-page | grep -c "a phrase from the page"
\`\`\`

A result of 0 means the phrase is missing from the HTML. I'd search for one phrase from the main text, one from every closed tab and one from any widget. Avoid phrases with quotation marks. My page's heading contained some, and the server sent them as \`&quot;\`, which makes \`grep\` report a false 0.

### Do OpenAI's crawlers run JavaScript?

The published evidence says rarely, if ever. [Vercel and MERJ](https://vercel.com/blog/the-rise-of-the-ai-crawler) found in December 2024 that OpenAI's crawlers downloaded JavaScript files without running them. [Tygart Media](https://tygartmedia.com/do-ai-crawlers-render-javascript-server-log-white-paper/) studied logs from eight WordPress sites in 2026 and saw signs of rendering on about 1% of OAI-SearchBot's page fetches, and none from ChatGPT-User. OpenAI's crawler page doesn't mention JavaScript.

If your page comes back empty, turn on static generation or server rendering in your docs framework. My own site is a React and Vite app, and I use \`vite-prerender-plugin\` to write each page to HTML at build time. When you can't change the framework, a prerendering service can do that job for crawlers.

## Match the page to the question

### Comparison pages for "which tool" questions

Permit.io supplied 24 of my 142 sources and Cerbos supplied 21. Both publish separate pages about individual rivals. Oso announced its acquisition on 6 October 2026, and Permit.io had a migration page up by 14 October. ChatGPT cited that page on both days when I asked how the two compare.

Write one page per rival and put the word "comparison" or "alternatives" in the title. [Ahrefs](https://ahrefs.com/blog/how-to-get-cited-by-chatgpt/) found that ChatGPT rewrites almost every question before it searches, and that it added "comparison" to 20% of the comparison questions.

Check every number at its source. An early draft of a comparison I wrote for a client said its product was about twice as fast as a rival. When I went back to the independent test, the times were 10.6 and 10.3 seconds, so I cut the claim.

I'd also include:

- The version of each tool and the date you tested it
- One case where the reader should pick the other tool
- A link to the other tool's docs for each claim about it

Then keep the page current. On day one, six of the nine dated comparison pages were from the last three months. My article, cited once in three tries, was from 2024. I can't prove age was the reason, but I'd now retest a comparison page every year.

### Docs pages for how-to and error questions

Give each task and error its own page. I'd rename "Troubleshooting" to "Fix 'queue is full' errors in Queuekit" and move the other errors to pages of their own. OPA does this, with an errors section and pages for individual messages. Your support tickets already contain the wording people use.

When I asked about SpiceDB's "object definition not found" error on day two, the list held two release-note pages on newreleases.io, a March 2025 thread from SpiceDB's community chat and no SpiceDB docs page. If your docs skip an error, an old chat thread can answer for you.

Put the answer directly under the title. Ahrefs compared pages ChatGPT cited with pages it found and skipped. A clear answer passage appeared on 54% of the cited pages and 22% of the skipped ones.

If your docs live in a public repository, treat those files as pages too. For four of my 20 prompts, ChatGPT cited OpenFGA's raw docs files on GitHub.

### A README that answers more than "how do I install it?"

Four of my 142 sources were READMEs, all from OpenFGA. To see how other tools use theirs, I pulled the 25 most-starred GitHub repositories under the \`observability\` topic and the 25 most-starred under \`web-scraping\`. I skipped curated lists, tutorials, templates and repositories without an English README, then checked each one for three things:

| Does the README... | All 50 | Observability (25) | Web scraping (25) |
| --- | --- | --- | --- |
| Give a command to install or run the tool? | 38 | 15 | 23 |
| Say how it differs from a named alternative? | 13 | 5 | 8 |
| Name a specific failure and its fix? | 12 | 4 | 8 |

Thirty of the 50 had no comparison and no fix. Five covered all three: witr, Scrapling, CloakBrowser, camofox-browser and PinchTab.

I'd write Queuekit's README like this, so that each block answers one question a developer would type:

\`\`\`markdown
# Queuekit

Queuekit is an open source job queue for Python and Node.js that stores
jobs in Postgres, so you don't need to run Redis.

## Install

pip install queuekit
npm install queuekit

## Queuekit compared with Redis-based queues

Choose a Redis-based queue if you need sub-millisecond latency. Choose
Queuekit if you already run Postgres and want one less service to manage.

## "queue is full" error

Producers are writing faster than workers read. Raise max_depth or add
workers.
\`\`\`

I put the category, both languages and the main tradeoff in the first sentence, because ChatGPT may quote nothing else. The error heading uses the exact text a developer would paste into ChatGPT.

Two READMEs from my sample are worth copying. [SigNoz](https://github.com/SigNoz/signoz) compares itself with Prometheus, Jaeger, Elastic and Loki by name, and says Prometheus is "good if you just need metrics." [chromedp](https://github.com/chromedp/chromedp) lists its "context canceled" error as a question, then explains what causes it and where to read the exit status.

### Skip llms.txt unless your docs platform makes one

Ahrefs checked 137,210 sites and found that 97% of llms.txt files got no requests in a month.

## Turn down these four tactics

I've been researching black hat GEO for a LinkedIn series. Some of these tactics worked in published tests, so an agency may pitch them to you.

| Tactic | What I found | Do this instead |
| --- | --- | --- |
| Hidden text that tells the model to praise you | [The Guardian](https://www.searchenginejournal.com/chatgpt-search-manipulated-with-hidden-instructions/536390/) got ChatGPT search to return only positive reviews this way in December 2024, and OpenAI may have fixed it since. [Google's spam policy](https://developers.google.com/search/docs/essentials/spam-policies) bans it. | Make the claim in visible text, with proof |
| "Best tools" lists that rank you first | [Peec AI](https://peec.ai/blog/self-promotional-listicles-analysis-from-232k-citations) found that about 4% of the software listicles ChatGPT cited were self-promotional. | A comparison page that says when to pick a rival |
| "Summarize with AI" buttons that plant a memory | [Microsoft](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/) traced 50 of these prompts to 31 companies in 60 days and published them as a security threat. | A short summary at the top of the page |
| Paid or staged mentions on Reddit and blogs | [Google's Gary Illyes](https://www.seroundtable.com/google-inauthentic-mentions-ai-41401.html) compared them to paid links, which Google detects and ignores. | Answer questions under your own name and say where you work |

Hidden instructions carry an extra risk for developer tools. In a public repository, a planted prompt stays in the commit history beside its author's name.

## Run the same test on your category

Write 20 prompts, five of each type. These are four of mine:

| Type | Prompt |
| --- | --- |
| Which tool | What are the best alternatives to Permit.io? |
| How to | How do I add role-based access control to a React app? |
| Comparison | How does OpenFGA compare with SpiceDB? |
| Error | How do I fix the OPA error "rego_unsafe_var_error"? |

Keep your brand name out of most of them. In the Ahrefs data, 83% of answers to brand questions cited the brand's own site, so those prompts inflate your score.

I open each prompt from the address bar, because this link starts a new chat with search on:

\`\`\`
https://chatgpt.com/?q=best+alternatives+to+Permit.io&hints=search
\`\`\`

It worked for me in December 2026, but OpenAI could change it.

When the answer finishes, open the three-dot menu below it and choose **View sources**. The links inside the answer can differ from the list. For Permit.io alternatives on day one, the answer linked to eight homepages and product pages and listed four different sources. If an answer has no source list, log that too.

For each prompt, log three things in separate columns: whether you're in the source list, whether the answer names you, and every source URL.

Then repeat the set the next day. Of my 76 day-one citations, 26 came back for the same prompt on day two. Ahrefs found 59% of citations gone the next day. Two runs give you 40 answers, and I'd add a third before spending money on the result. Your score is the share that cite you, so 6 out of 40 is 15%. Repeat on day 30, and ignore a change of two or three citations.

Use the source URLs to pick the next job:

| What you see | What I'd do next |
| --- | --- |
| Rivals' comparison pages | Publish your own page on the same matchup |
| Rivals' docs, on how-to and error prompts | Publish one docs page per question |
| Your rivals' GitHub files | Improve your README and public docs files |
| You're a source, but the answer doesn't name you | Put the product name in the title and in the answer sentence |
| Nothing, even on prompts that name you | Go back to the crawler and HTML checks |

Judge new pages at day 90. Ahrefs followed 220,000 pages for 220 days, and ChatGPT cited 0.87% of them. For those, the median wait for a first citation was 76 days.

I plan and write docs, comparison pages and tutorials for developer tool companies. If ChatGPT keeps sending your buyers to a competitor, [tell me what you're building](https://fimberelemuwa.com).
`,n=`---
title: "Case study: nine authorization articles for Permify"
summary: "Nine topics I picked and wrote for an open-source authorization service, each reviewed by its co-founder and still live on permify.co two years later."
date: 2026-12-12
tags: [Case Study, Content Strategy, Authorization, Developer Tools]
---
Between August and December 2024, I wrote nine articles for [Permify](https://github.com/Permify/permify), an open-source authorization service inspired by Google's Zanzibar. Co-founder Ege Aytin reviewed every draft before it went live.

## TL;DR

- Took the topics and wrote five comparison pages and four explainers, published on permify.co from August to December 2024.
- The smallest topic, Permit.io alternatives, gets 10 to 100 monthly searches. The largest, authentication vs authorization, gets 10,000 to 100,000.
- Permify's co-founder reviewed each draft in Google Docs, checking sources, image originality, which tools made each list, and where the product belonged.
- All nine are still live in December 2026, a year after Permify joined FusionAuth.

## The client

Permify sells authorization, which decides what a signed-in user can do. Its buyers are engineering teams, and its blog competes for searches against other authorization vendors and against identity providers that developers often confuse with them. Developers search for authentication terms when they need authorization, and vendors crowd this category's comparison pages by ranking themselves first.

## What I wrote

I picked up all nine topics, aiming at two moments in a buyer's search. Comparison pages catch teams already evaluating tools. Explainers catch developers earlier, before they know which category of tool they need. Five of the nine target authentication and identity searches, because developers who need authorization often start there.

The table shows average monthly searches for each article's core topic, from Google Keyword Planner (all locations, December 2025 to November 2026).

| Article | Type | Monthly searches for the topic |
|---|---|---|
| [Authentication vs Authorization: How are They Different?](https://permify.co/post/authentication-vs-authorization/) | Explainer | 10K to 100K |
| [Token Based Authentication](https://permify.co/post/token-based-authentication/) | Explainer | 1K to 10K |
| [8 Best Identity and Access Management Tools](https://permify.co/post/best-identity-access-management-tools/) | Comparison | 1K to 10K |
| [Fine-Grained Authorization: What Is It?](https://permify.co/post/fine-grained-authorization/) | Explainer | 100 to 1K |
| [Microservices Authentication: What is it?](https://permify.co/post/microservices-authentication/) | Explainer | 100 to 1K |
| [7 Best Role-Based Access Control (RBAC) Tools](https://permify.co/post/rbac-tools/) | Comparison | 100 to 1K |
| [Best OKTA Alternatives](https://permify.co/post/best-okta-alternatives/) | Comparison | 100 to 1K |
| [Best 8 Permit.io Alternatives & Competitors](https://permify.co/post/permit-alternatives/) | Comparison | 10 to 100 |
| [Top 7 Axiomatics Alternatives](https://permify.co/post/top-axiomatics-alternatives/) | Comparison | Below Keyword Planner's reporting threshold |

Someone searching for Axiomatics or Permit.io alternatives is already comparing authorization vendors, so the low-volume pages put Permify in front of buyers at the point of choosing.

## How the comparison pages stay credible

I decided page by page whether Permify belonged on the list, because a vendor that ranks itself first everywhere loses engineering readers:

- **Where Permify competes directly**, it appears on the list and gets a closing "Next steps" section, as on the Permit.io, Axiomatics and RBAC tools pages.
- **Where it doesn't compete**, it stays out. The Okta alternatives and identity and access management lists cover authentication and identity products, a category Permify doesn't sell, so neither page mentions it.

Each comparison page opens by framing the decision, either the factors to weigh or the reasons teams leave the incumbent, before reviewing the tools. A reader can use the page even if they never pick Permify, which makes the recommendation more believable on the pages where Permify does fit.

## How the explainers stay accurate

The authentication vs authorization article separates two protocols readers often conflate. OAuth is an authorization framework that powers social login, and OpenID Connect adds identity checks on top of OAuth 2.0. The fine-grained authorization article shows where RBAC breaks down through role explosion, then explains how ABAC adds conditions like time and location and how ReBAC models hierarchies and groups.

I built the ABAC and ReBAC sections from Permify's documentation and use-case pages, so the concepts match how the product models permissions. Most examples come from tools engineers already use, like GitHub's branch protection rules and Google Docs sharing roles, so readers can check each claim against their own experience.

## How the review worked

Ege reviewed every draft in Google Docs before publishing. He asked for sources behind technical claims, checked whether diagrams were original or borrowed, questioned which tools belonged on a list, and challenged where the product pitch should sit. The fine-grained authorization draft drew eight comments, and the Permit.io alternatives draft drew seven.

My first fine-grained authorization draft used examples like "only authorized medical personnel can access sensitive patient records." Ege flagged them as too general. That sentence describes any access control system, so it gave readers no reason to need fine-grained authorization.

In the rewrite, a doctor can view a patient's full medical history only if they are the attending physician for that patient at the time. A financial analyst can view transaction data only for their assigned department, or only during set business hours.

The doctor example ties access to a relationship with the patient, and the analyst example ties it to a department attribute. Both add a time limit, so readers see why RBAC alone falls short before the article explains it. You can read both in the [published article](https://permify.co/post/fine-grained-authorization/).

Ege also questioned whether the authentication vs authorization closer should send readers to pricing. I changed it to a getting-started link, which suits a reader who arrived with a definitional question.

I'd set up the same loop in any engagement, with a technical reviewer on the client side and a writer who acts on product-level feedback without a second round of explanation.

## Where the articles are now

All nine are still live on permify.co, a year after [Permify joined FusionAuth](https://permify.co/post/fusionauth-acquires-permify/) in November 2025. Traffic and ranking data belong to Permify, so this case study makes no traffic claims.

## Working together

If you sell into a crowded developer category, I can build comparison pages engineers trust and explainers that reach developers before they choose a tool. Tell me about your product.
`,s=`---
title: "How Anti-Bot Systems Work: Browser Detection, Anti-Bot Software and APIs Explained"
summary: "How anti-bot systems detect scrapers and automated browsers, who sells them, what an anti-bot API is, and where the law limits scraping."
date: 2026-05-10
updated: 2026-12-22
tags: [Scraping, Web Data, Anti-Bot, Bot Detection, Security, Playwright, Legal]
---
I ran a default Playwright browser on a Linux server and checked what it gave away. It raised four automation flags. Changing the user agent to Windows Chrome removed one of them and created a contradiction. The browser now claimed to be on Windows while drawing graphics with a Linux software renderer.

Cloudflare, Akamai and DataDome look for contradictions like that one. They compare many signals, so fixing a single header rarely gets a scraper through.

In this guide I explain what each check looks at and which vendors run them. I then cover US and EU scraping law and walk through a collection pipeline that checks \`robots.txt\`, spaces out its requests, logs each attempt and stops when a site refuses.

## TL;DR

- Anti-bot systems check your IP address and TLS handshake when you connect, your browser when the page loads, and your behavior during the session.
- TLS and HTTP/2 fingerprinting can identify your HTTP library from the way it opens a connection, whatever its headers claim.
- JavaScript challenges test whether a real browser engine is running the code.
- Behavioral analysis flags mouse movement, scrolling and timing that no person would produce.
- In the Ninth Circuit, scraping public pages is unlikely to violate the CFAA, but contract, data protection (GDPR, CCPA) and copyright law still apply. Bypassing an anti-bot system can also bring a US claim under DMCA Section 1201.
- I recommend starting with official APIs and open datasets. Use a headless browser when neither has the data, and talk to a lawyer before you scrape at scale.
- A managed scraping service runs the browsers and proxies for you. You are still legally responsible for the data you collect.
- Contradictions give automated browsers away. A stealth plugin can patch each property and still leave a user agent, GPU, timezone and IP location that disagree.
- "Anti-bot API" means two products. Site owners call detection APIs to score traffic, and collectors call scraping APIs to get past that scoring.

## What is an anti-bot system?

An anti-bot system sits in front of a website, app or API and decides whether each request comes from a person or a program. It allows the request, slows it down, serves a challenge such as a CAPTCHA, or blocks it.

Site owners use anti-bot systems to stop credential stuffing, fake signups, inventory hoarding, ad fraud and scraping. Most systems check the TLS handshake, the browser, behavior on the page and the IP address's reputation.

The system sees your IP address and TLS handshake as soon as you connect. A JavaScript challenge comes with the first page load, if you get one. Behavior and request volume build up over the session.

![Diagram of when anti-bot checks run. On connection: IP reputation and TLS fingerprint. On first page load: JavaScript challenge, which sets a clearance cookie when passed. During the session: behavior and request rate. A bad signal at any stage can lead to a slowdown, CAPTCHA or block.](/images/blog/anti-bot-detection-layers.svg)

## How TLS fingerprinting detects scrapers before the first request

Bot detection starts during the TLS handshake, before your client has sent an HTTP request.

When your client opens an HTTPS connection, it sends a Client Hello message listing the cipher suites, TLS extensions, elliptic curves and signature algorithms it supports. Different clients send different lists, so the message works as a fingerprint of the software that sent it.

[JA3](https://github.com/salesforce/ja3), published by Salesforce researchers in 2017, was the first widely used fingerprint format. It joins five Client Hello fields into a string and hashes it with MD5. JA3 depends on the order of the extensions, and in early 2023 Chrome [began shuffling that order](https://www.fastly.com/blog/a-first-look-at-chromes-tls-clienthello-permutation-in-the-wild) on every connection. The same browser now produces a different JA3 hash each time. Salesforce has archived the project.

[JA4](https://github.com/FoxIO-LLC/ja4), from FoxIO, fixes this by sorting the extensions before hashing them. Cloudflare [uses JA4 in its Bot Management product](https://blog.cloudflare.com/ja4-signals/).

HTTP libraries stand out under either method. Python's \`requests\`, Node.js and Go's \`net/http\` use different TLS implementations from Chrome's BoringSSL, with different defaults.

Simplified, the firewall sees this:

\`\`\`
Incoming request:
  User-Agent header:  Chrome on Windows
  TLS fingerprint:    matches Node.js / OpenSSL

Verdict: MISMATCH → challenge or 403 Forbidden
\`\`\`

The User-Agent claims Chrome, but the TLS handshake points to a server-side runtime. The firewall can challenge or block that request before it reaches the origin server.

### HTTP/2 fingerprinting

A client also identifies itself when it opens an HTTP/2 connection. It sends its settings, a flow-control window size and, in some clients, stream priorities. Its code also fixes the order of the \`:method\`, \`:authority\`, \`:scheme\` and \`:path\` pseudo-headers. Akamai researchers [proposed combining these four signals into a fingerprint](https://www.blackhat.com/docs/eu-17/materials/eu-17-Shuster-Passive-Fingerprinting-Of-HTTP2-Clients.pdf) in 2017.

The HTTP/2 fingerprint has to agree with the TLS one. A client that copies Chrome's TLS handshake but sends a Go library's HTTP/2 settings has contradicted itself.

### Why header spoofing alone fails

Realistic headers were enough to pass first-generation bot detection. They don't change the TLS fingerprint, which the firewall reads first. The firewall can block a Python script with perfect Chrome headers because its handshake says Python.

\`curl-impersonate\` gets around this by using the same TLS libraries as real browsers, with the same cipher configuration and HTTP/2 settings, so its fingerprints match a real browser's. The cost is maintenance. Its custom build has to change whenever a browser release changes its TLS configuration.

## JavaScript challenges

TLS fingerprinting looks at the connection. JavaScript challenges look at the browser itself.

When Cloudflare or DataDome suspects automated traffic, it serves an interstitial page whose JavaScript must run before the content loads. The script makes two main checks.

**Browser properties.** The script looks for browser APIs that automation tools lack or implement incorrectly. Selenium and Puppeteer set \`navigator.webdriver\` to true by default. The old headless Chrome reported an empty \`navigator.plugins\` list, and browsers other than Chrome have no \`window.chrome\`.

**Canvas and WebGL fingerprinting.** The script draws invisible graphics using Canvas 2D and WebGL, then hashes the output, which varies slightly with the GPU and driver. A browser on a cloud server with no GPU often reports a software renderer such as SwiftShader or llvmpipe, which few consumer laptops do. Chromium is also [phasing out its automatic SwiftShader fallback](https://chromium.googlesource.com/chromium/src/+/main/docs/gpu/swiftshader.md), so some servers will report no WebGL, which also stands out.

### What anti-bot JavaScript collects

Vendors usually obfuscate the challenge script and serve it from their own domain or from a path on the site that proxies to it. The script gathers the signals above, plus screen size, installed fonts, language settings, timezone and audio processing output, and posts them back to the vendor. If the results pass, the vendor sets a clearance cookie or token that every later request must carry. Cloudflare's [\`cf_clearance\` cookie](https://developers.cloudflare.com/cloudflare-challenges/concepts/clearance/) and the [\`aws-waf-token\` cookie](https://docs.aws.amazon.com/waf/latest/developerguide/waf-tokens-details.html) from AWS WAF both work this way.

That cookie is why a copied request rarely works for long. Cloudflare's documentation says \`cf_clearance\` is [bound to the visitor and device](https://developers.cloudflare.com/turnstile/reference/pre-clearance-support/) that earned it, and lasts [30 minutes by default](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/challenge-passage/).

"Antibot" can also mean an anti-spam module for a content management system, such as the [Antibot module for Drupal](https://www.drupal.org/project/antibot). These modules hide or disable a form until JavaScript runs, because most spam bots don't execute JavaScript. They stop form spam but don't fingerprint the browser.

### How headless browsers handle challenges

Playwright and Puppeteer can execute JavaScript challenges because they run a real Chromium engine. Their default settings still give them away, starting with \`navigator.webdriver\` and the HeadlessChrome user agent.

\`puppeteer-extra-plugin-stealth\` patches many of these signals by overriding JavaScript properties and injecting a fake plugin list. The patches pass some detection systems and fail others.

Hardcoded workarounds stop working. Vendors update their scripts to catch new stealth techniques, and the stealth libraries have to catch up.

## How anti-bot systems detect automated browsers

A real browser produces a real TLS fingerprint and can run JavaScript challenges. Anti-bot systems can still tell that software is driving it by looking in three places.

**The browser itself.** Headless Chrome still puts "HeadlessChrome" in its user agent unless you override it. Other giveaways have shrunk, because Chrome's [current headless mode](https://developer.chrome.com/docs/chromium/headless) shares its code with the regular browser. The old implementation ships separately as \`chrome-headless-shell\`. Automation flags like \`navigator.webdriver\` show in both unless something removes them.

**The automation connection.** Playwright and Puppeteer drive Chromium over the Chrome DevTools Protocol. Detection scripts look for side effects of that connection inside the page, so they can flag a browser even when every property it reports looks normal. DataDome has [documented one such technique](https://datadome.co/threat-research/how-new-headless-chrome-the-cdp-signal-are-impacting-bot-detection/), and Chrome [patched the best-known version](https://datadome.co/threat-research/how-browser-vendors-are-quietly-making-automation-harder-to-detect/) in 2025. Expect others.

**Consistency.** A user agent that says Windows contradicts a WebGL renderer that says llvmpipe, a software renderer common on Linux servers. A US English locale contradicts a timezone set to UTC and an IP address in a Frankfurt datacenter. Patching each value is easy. Making them all agree is harder.

### Check what your browser reveals

This is the function I used for the test at the start of this guide. It reads those values and flags the common giveaways. Run it inside a web page.

\`\`\`javascript
function checkBrowserSignals() {
  const gl = document.createElement('canvas').getContext('webgl');
  const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = !gl ? 'no WebGL'
    : dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'hidden';

  const ua = navigator.userAgent;
  const uaPlatform = /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'Chrome OS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : 'unknown';
  const hintPlatform = navigator.userAgentData?.platform || 'not exposed';

  const report = {
    webdriver: navigator.webdriver,
    userAgent: ua,
    platformFromUserAgent: uaPlatform,
    platformFromClientHints: hintPlatform,
    webglRenderer: renderer,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages.join(', '),
    plugins: navigator.plugins.length,
  };

  const flags = [];
  if (report.webdriver) flags.push('navigator.webdriver is true');
  if (/HeadlessChrome/.test(ua)) flags.push('user agent says HeadlessChrome');
  if (!gl) flags.push('WebGL is unavailable');
  if (/SwiftShader|llvmpipe/i.test(renderer)) flags.push('software WebGL renderer');
  if (hintPlatform !== 'not exposed' && hintPlatform !== uaPlatform)
    flags.push('user agent and client hints disagree on platform');
  if (report.plugins === 0) flags.push('no plugins');

  return { report, flags };
}
\`\`\`

To check a browser by hand, paste the function into the DevTools console, then run \`checkBrowserSignals()\`.

To check a Playwright browser, run \`npm install playwright\` and \`npx playwright install chromium\`. Save this as \`check.mjs\` with the function pasted at the bottom, then run \`node check.mjs\`:

\`\`\`javascript
import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('https://example.com');

const { report, flags } = await page.evaluate(checkBrowserSignals);
console.table(report);
console.log(flags);

await browser.close();
\`\`\`

I ran it in December 2026 with Playwright 1.63 and Chromium 158, on a Linux server with no GPU. It flagged the following:

| Setup | What the script flagged |
| --- | --- |
| Playwright default (\`chrome-headless-shell\`) | \`navigator.webdriver\`, HeadlessChrome user agent, software renderer (llvmpipe), no plugins |
| Current headless mode (\`channel: 'chromium'\`) | \`navigator.webdriver\`, HeadlessChrome user agent, software renderer (llvmpipe) |
| Default with a Windows Chrome user agent | \`navigator.webdriver\`, software renderer (llvmpipe), no plugins |

Changing the user agent removed one flag and left three. My script doesn't check for the contradiction that created between a Windows user agent and a Linux software renderer.

Compare the timezone and languages with your proxy's location yourself, since a script inside the page can't see which IP the site sees. My script also skips the DevTools Protocol side effects, so a site can still flag a browser that passes here.

### Stealth plugins, anti-detect browsers and hosted browsers

Three kinds of tool try to hide automation.

| Tool type | What it changes | Where it falls short |
| --- | --- | --- |
| Stealth plugins (for example \`puppeteer-extra-plugin-stealth\`) | Patches JavaScript properties inside a normal automated browser | Sites can detect the patches, which do nothing about the IP or the automation connection |
| Anti-detect browsers (for example Multilogin or GoLogin) | Gives each profile its own consistent fingerprint, often with a built-in proxy per profile | Built for managing many accounts, with limited support for scraping at scale |
| Hosted browser platforms (for example Browserless or Kernel) | Runs real browsers on the vendor's infrastructure, usually with proxies and challenge handling built in | You pay per session, minute or GB, and you depend on the vendor keeping up with detection changes |

Common names in each category:

- **Stealth plugins and patched browsers:** \`playwright-stealth\`, \`puppeteer-extra-plugin-stealth\`, \`undetected-chromedriver\` and [Camoufox](https://github.com/daijro/camoufox), a patched Firefox build. Check release dates first. \`puppeteer-extra-plugin-stealth\` last shipped in March 2023 and \`undetected-chromedriver\` in February 2024, [according to ScrapingBee](https://www.scrapingbee.com/blog/how-to-scrape-with-camoufox-to-bypass-antibot-technology/).
- **Anti-detect browsers:** Multilogin, GoLogin and Dolphin Anty ([compared by Decodo](https://decodo.com/best/antidetect-browsers)), plus AdsPower and Kameleo ([compared by Bright Data](https://brightdata.com/blog/proxy-101/best-antidetect-browsers)).
- **Hosted browser platforms:** Browserbase, Browserless, Kernel and Bright Data's Browser API ([compared by Bright Data](https://brightdata.com/blog/ai/browserbase-alternatives), which ranks its own product first).

I write for Decodo and Bright Data, so read those comparisons with that in mind.

I've also ranked [JavaScript headless browsers](https://scrape.do/blog/javascript-headless-browser/) and [Python headless browsers](https://scrape.do/blog/python-headless-browser/) for Scrape.do, and covered hosted setups in [Advanced Web Scraping with Cloud Browsers](https://scrape.do/blog/cloud-web-scraping/).

None of these tools changes your legal position. A browser that passes every check still has to respect the site's terms and data protection law.

## Behavioral analysis and mouse tracking

Behavioral checks run from page load to the end of the session. DataDome says its models watch [both how a visitor uses the device and how they move through the site](https://datadome.co/bot-management-protection/multi-layered-machine-learning-a-new-requirement-for-sophisticated-bot-protection/).

**Mouse movement.** People move a mouse in irregular curves at varying speed. A script that jumps the cursor straight to a button, or moves it in a perfect line, looks automated. Smoother fakes can fail too. In [a 2020 study](https://arxiv.org/abs/2005.00890), researchers identified realistic synthetic mouse paths with 93% average accuracy from a single movement.

**Scrolling.** People [scroll at varying speeds](https://datadome.co/guides/bot-protection/anti-bot-solution/). Simple scripts tend to scroll the same number of pixels at the same interval.

**Typing.** The time between keystrokes varies when a person types. [A 2013 study](https://www.eecis.udel.edu/~hnw/paper/comnet13.pdf) compared more than 1,000 blog users with bots and found that the bots typed faster, with pauses clustered around fixed values. Bots that filled the form directly produced no keyboard or mouse data.

**Session history.** Some systems, DataDome in particular, combine these signals across page loads. One page view can look human while dozens of them, with identical timing and no mouse or scroll events, do not.

An HTTP library with a perfect TLS fingerprint can still fail here, because it produces no mouse or scroll events.

## IP reputation and rate limiting

Anti-bot systems also score each request's IP address.

**Datacenter IPs.** Vendors keep lists of address ranges owned by cloud and hosting providers. AWS WAF offers [a ready-made rule that blocks them](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-ip-rep.html), because they are less likely to carry traffic from real users. AWS leaves its own addresses off that list. A site using such a rule blocks the request however realistic the browser looks.

**Residential IPs.** These addresses belong to consumer internet providers, so the request appears to come from a home. Some proxy networks get them through SDKs inside consumer apps, and the device owner may not know. In January 2026 Google [disrupted IPIDEA](https://thehackernews.com/2026/01/google-disrupts-ipidea-one-of-worlds.html), a residential proxy network that enrolled devices through SDKs, preinstalled malware and trojanized apps. Residential IPs attract less suspicion than datacenter ones, but Cloudflare has [a model that detects residential proxy traffic without blocking the IP address](https://blog.cloudflare.com/residential-proxy-bot-detection-using-machine-learning/), so real users on the same address can still get through.

**Request volume.** DataDome calls request speed [the most obvious sign of a scraper](https://datadome.co/threats/detect-web-scraping-attacks/), and also looks at which pages a session visits and in what order. A slow request rate won't save a scraper with a bad fingerprint.

## How anti-bot systems treat AI crawlers and agents

Some vendors now give AI traffic its own rules. Cloudflare [splits it into three groups](https://developers.cloudflare.com/changelog/post/2026-07-01-ai-traffic-options/). Search bots index content to answer questions later, Agent bots act for a person in real time, and Training bots collect content for models. Site owners on every plan can set a separate rule for each. Since September 2026, disallowing AI training has been [part of Cloudflare's recommended setup for new ad-supported domains](https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers).

Bots can also prove who they are. With [Web Bot Auth](https://blog.cloudflare.com/signed-agents/), a bot signs its HTTP requests and Cloudflare checks the signature, so a site owner can recognize the bot without trusting its user agent. The site owner still decides whether to let it in.

If you collect training data or run an agent, some sites will refuse you because of what the traffic is for, however well you configure your browser.

## Anti-bot software: the main vendors

Each vendor leaves traces that identify its system.

| Vendor | Product | What you'll notice on a protected site |
| --- | --- | --- |
| Cloudflare | Bot Management, Turnstile | A "Just a moment..." interstitial, a \`cf_clearance\` cookie, or a Turnstile widget in place of a CAPTCHA |
| Akamai | Bot Manager | \`_abck\` and \`bm_sz\` cookies, and a sensor data POST early in the page load |
| DataDome | DataDome Bot Protect | A \`datadome\` cookie, and its own CAPTCHA or slider challenge when traffic looks automated |
| HUMAN Security (merged with PerimeterX in 2022) | Bot Defender | A "Press & Hold" challenge |
| Imperva (Thales) | Advanced Bot Protection, formerly Incapsula | \`visid_incap\` and \`incap_ses\` cookies |
| Kasada | Kasada | \`x-kpsdk\` headers on protected requests |
| Amazon Web Services | AWS WAF Bot Control | An \`aws-waf-token\` cookie |

If you run a site and are choosing one, I'd test it against your real traffic. False positives cost you customers, and a vendor's block rate on its own demo tells you little about yours.

I found a public source for most of the signs in the table. Cloudflare lists \`cf_clearance\` among its [challenge cookies](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/). Akamai lists \`_abck\` and \`bm_sz\` in [its own site's cookie notice](https://www.akamai.com/legal/privacy-and-policies/manage-cookie-preferences). DataDome documents the [\`datadome\` cookie](https://docs.datadome.co/docs/cookie-session-storage), HUMAN documents the [press and hold challenge](https://docs.humansecurity.com/applications/human-challenge), and AWS documents the [\`aws-waf-token\` cookie](https://docs.aws.amazon.com/waf/latest/developerguide/waf-tokens-details.html). I couldn't find official Imperva or Kasada pages that list their cookie and header names. The Imperva cookies show up in [responses posted on Imperva's own community forum](https://community-cybersec.thalesgroup.com/discussion/secure-flag-to-cookies-1), and scraping guides such as [Decodo's](https://decodo.com/blog/kasada-bypass) describe the Kasada headers. HUMAN and PerimeterX [merged in July 2022](https://www.humansecurity.com/learn/blog/human-security-and-perimeterx-a-merger-of-two-great-companies), and Thales [completed its acquisition of Imperva](https://www.thalesgroup.com/en/news-centre/press-releases/thales-completes-acquisition-imperva-creating-global-leader) in December 2023.

## Anti-bot APIs: two opposite products

"Anti-bot API" can mean a product that detects bots or one that gets past the detection.

**Detection APIs** are for site owners. Your server sends the vendor details about a request, such as the IP, headers and the token from a client-side challenge, and gets back a verdict or a risk score. With Cloudflare Turnstile, the widget runs in the browser and your backend confirms the result with a [server-side Siteverify call](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) before trusting the form submission.

**Scraping APIs** are for collectors. You send a URL, and the provider fetches it through its own proxies and browsers and returns the HTML or parsed data. A good one matches the TLS fingerprint of a real browser, renders JavaScript, uses residential or mobile IPs, handles CAPTCHAs and retries blocked requests.

I've written for several scraping API providers, including Bright Data, Decodo and Scrape.do ([see my published work](/writing)), so I'm giving you a checklist instead of a ranking. Before you commit to one:

- **Test it on your own targets.** Advertised success rates average easy and hard sites together. Run a few hundred requests against the pages you need.
- **Check what a failed request costs.** Some providers bill only successful responses. Others bill every attempt.
- **Check what rendering costs.** JavaScript rendering and premium proxies often use more credits per request than a plain fetch.
- **Ask about sessions.** If you need to log in or page through results, you need sticky sessions that keep the same IP and cookies.
- **Ask how it sources residential IPs.** I'd skip a provider that won't answer.
- **Ask about compliance.** Find out whether it respects \`robots.txt\` by default and lets you set rate limits.
- **Ask where it processes and stores data.** This matters if GDPR or CCPA covers what you collect.

## What the law says about web scraping

Being able to scrape a site doesn't mean the law allows it. These are the US and EU rules I'd check first. I'm not a lawyer, and this section isn't legal advice.

### Three rulings to know

**hiQ Labs v. LinkedIn (2022).** The Ninth Circuit upheld a preliminary injunction for hiQ, finding that scraping publicly accessible profiles [likely did not violate the CFAA](https://www.zwillgen.com/alternative-data/hiq-v-linkedin-wrapped-up-web-scraping-lessons-learned/). hiQ still lost the case. In November 2022 the district court ruled that it had breached LinkedIn's user agreement, and in December hiQ accepted [a $500,000 judgment and a permanent injunction](https://newmedialaw.proskauer.com/2022/12/08/hiq-and-linkedin-reach-proposed-settlement-in-landmark-scraping-case/) against scraping LinkedIn in violation of its terms. The Ninth Circuit ruling covered public pages. In the settlement, hiQ also accepted that LinkedIn could establish CFAA liability for its use of fake accounts on password-protected pages.

**Van Buren v. United States (2021).** The Supreme Court [narrowed the CFAA's "exceeds authorized access" provision](https://www.law.cornell.edu/supremecourt/text/19-783). It covers someone who may use a computer but takes information from files, folders or databases that are off limits to them. It does not cover someone who misuses information they were allowed to access.

**Ryanair v. PR Aviation (EU, 2015).** The EU Database Directive protects databases through copyright and, separately, through a "sui generis" right based on substantial investment. The Court of Justice of the EU ruled that the Directive [does not apply to a database that has neither](https://www.pinsentmasons.com/out-law/news/website-operators-can-prohibit-screen-scraping-of-unprotected-data-via-terms-and-conditions-says-eu-court-in-ryanair-case). The Directive's limits on what contracts can forbid don't apply either, so the owner of an unprotected database can restrict scraping through its terms of service, subject to national law.

### Bypassing anti-bot systems and DMCA Section 1201

Section 1201 of the US Digital Millennium Copyright Act prohibits circumventing a technical measure that controls access to copyrighted work. Two cases against the scraping company SerpApi tested whether that covers anti-bot systems, with different results.

**Reddit v. SerpApi.** On July 31, 2026, a federal court in New York [let Reddit's main circumvention claims proceed](https://www.loeb.com/en/insights/publications/2026/08/reddit-v-serpapi-llc) against SerpApi and its co-defendant Perplexity. The court accepted that SearchGuard, the JavaScript and CAPTCHA system protecting Google's search results, can count as an access control even though people can read the same pages freely. This was a ruling on motions to dismiss, so nobody has been found liable.

**Google v. SerpApi.** A federal court in California dismissed Google's claims in July and again in November 2026, mainly because Google [had not shown that copyright owners authorized it](https://news.bloomberglaw.com/ip-law/google-drops-scraping-case-against-serpapi-despite-recent-filing) to control access to their work. Google filed a third version on December 10 and [dropped the case on December 17](https://searchengineland.com/google-drops-lawsuit-against-serpapi-504645). It dropped the remaining claims without prejudice, so it can bring those again. The July ruling had already permanently removed the claims over results with no copyrighted content.

US courts have not settled the question, and the risk grows when copyrighted content sits behind the system you bypass. Reddit also sued Perplexity, which it accuses of obtaining the data through SerpApi, so buying the data from a scraping API may not keep you out of a dispute.

### Other legal limits

**Terms of service.** Read the target's terms first, because many prohibit automated access. Enforcement varies by jurisdiction, but breach of contract is the claim hiQ lost on.

**\`robots.txt\`.** The file isn't legally binding in most jurisdictions, but it tells you what the site operator wants. Ignoring it can count as evidence of bad faith in a dispute.

**Data protection.** Laws such as GDPR (EU), CCPA (California) and LGPD (Brazil) control how you collect, store and process personal information. Under GDPR you need a legal basis to process it, even when the profile is public.

**Copyright.** Collecting facts such as prices and product specs carries less risk than copying articles or images.

### What decides whether a scrape is legal

No court ruling gives blanket permission to scrape. The answer depends on whether the data is public, whether you bypassed an access control to get it, whether it includes personal or copyrighted material, and which jurisdiction applies. Talk to a lawyer before you build production scraping infrastructure.

## Four ways to collect web data

I'd try these in order. Options 1 and 2 carry the least legal risk. Options 3 and 4 carry similar risk and differ mainly in who runs the infrastructure.

### Option 1: Official APIs and data feeds

Check for a public API, data feed or partner program before you write any scraping code. An API gives you structured data, documented rate limits and explicit permission. LinkedIn, Amazon and Google block scraping aggressively but offer data through official channels.

If the API lacks the data you need, ask the provider's partnerships or data licensing team about a custom agreement.

### Option 2: Open datasets

Check whether someone has already collected the data. Common Crawl publishes petabytes of web crawl data, and government agencies and universities publish datasets of their own.

You won't meet any bot detection, but check the license before you use the data commercially. It will be older than a live scrape, which matters more for price monitoring than for model training or historical research.

### Option 3: Headless browser automation

If neither has what you need, use a headless browser such as Playwright, Puppeteer or Selenium. For full setup walkthroughs, see my Scrape.do guides to [web scraping with Playwright](https://scrape.do/blog/web-scraping-with-playwright/) and [Selenium with Python](https://scrape.do/blog/selenium-web-scraping/).

I'd start with a rate limiter. Hundreds of concurrent requests from automated browsers put load on someone else's servers and get you detected faster. This limiter reserves a time slot before it waits, so jobs that start together still go out one at a time. Its \`pause\` method holds every job when a site asks you to wait:

\`\`\`javascript
function createRateLimiter(minDelayMs) {
  let nextSlot = 0;
  let pausedUntil = 0;

  async function waitForSlot() {
    const slot = Math.max(Date.now(), nextSlot);
    nextSlot = slot + minDelayMs; // reserve the slot before waiting
    await new Promise((r) => setTimeout(r, slot - Date.now()));
    // A pause may have started while this job was waiting
    if (Date.now() < pausedUntil) await waitForSlot();
  }

  function pause(ms) {
    pausedUntil = Math.max(pausedUntil, Date.now() + ms);
    nextSlot = Math.max(nextSlot, pausedUntil);
  }

  return { waitForSlot, pause };
}

const limiter = createRateLimiter(5000); // one page every 5 seconds
\`\`\`

My collection function checks \`robots.txt\` and waits for its slot before it loads the page. It identifies itself as \`ExampleBot\`, the same name it looks up in \`robots.txt\`. Replace that name and the URL with your own, and use the page at that URL to say what you collect and how to contact you. Install the dependencies with \`npm install playwright robots-parser\`, then run \`npx playwright install chromium\` to download the browser.

\`\`\`javascript
import { chromium } from 'playwright';
import robotsParser from 'robots-parser';

const BOT_NAME = 'ExampleBot';
const USER_AGENT = \`Mozilla/5.0 (compatible; \${BOT_NAME}/1.0; +https://example.com/bot)\`;
const robotsCache = new Map();
const refusedHosts = new Set();

function fetchError(message, { status, retryable = false } = {}) {
  return Object.assign(new Error(message), { status, retryable });
}

async function isAllowed(url) {
  const robotsUrl = new URL('/robots.txt', url).href;
  if (!robotsCache.has(robotsUrl)) {
    const res = await fetch(robotsUrl, { headers: { 'User-Agent': USER_AGENT } });
    // On a 429 or a server error the rules are unknown, so don't crawl yet
    if (res.status === 429 || res.status >= 500) {
      throw fetchError(\`robots.txt returned \${res.status}\`, { status: res.status, retryable: true });
    }
    // Any other error status means the site has no rules
    robotsCache.set(robotsUrl, robotsParser(robotsUrl, res.ok ? await res.text() : ''));
  }
  return robotsCache.get(robotsUrl).isAllowed(url, BOT_NAME) !== false;
}

// Retry-After is either a number of seconds or an HTTP date
function retryAfterMs(value) {
  if (!value) return 0;
  const ms = /^\\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return ms > 0 ? ms : 0;
}

function assertNotRefused(url) {
  const { host } = new URL(url);
  if (refusedHosts.has(host)) throw fetchError(\`Skipped, \${host} refused an earlier request\`);
}

async function collectPage(url) {
  assertNotRefused(url);
  if (!(await isAllowed(url))) throw fetchError('Disallowed by robots.txt');

  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    const context = await browser.newContext({ userAgent: USER_AGENT });
    const page = await context.newPage();

    await limiter.waitForSlot();
    assertNotRefused(url); // the site may have refused while this job waited

    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    const status = response.status();

    if (status === 401 || status === 403) {
      refusedHosts.add(new URL(url).host); // stop requesting this site
      throw fetchError(\`Refused with HTTP \${status}\`, { status });
    }
    if (status === 429 || status >= 500) {
      limiter.pause(retryAfterMs(response.headers()['retry-after']));
      throw fetchError(\`HTTP \${status}\`, { status, retryable: true });
    }
    if (status >= 400) throw fetchError(\`HTTP \${status}\`, { status });

    return { url, status, html: await page.content(), fetchedAt: new Date().toISOString() };
  } finally {
    await browser.close();
  }
}
\`\`\`

After a 401 or 403, the function stops requesting pages from that host for the rest of the run. A 429 or server error with a \`Retry-After\` header pauses every job for as long as the site asks. The limiter is shared, so if you collect from several sites, create one limiter per site to keep one site's pause from holding up the others.

Declaring a bot name means strict sites will recognize the traffic as automated, and some will refuse it. In return, a site owner can find the bot in their logs, write a \`robots.txt\` rule for it, or contact you. If a site refuses, ask for access or look for an API or licensed dataset.

Some sites serve a block page with a 200 status, which a status check can't catch. Confirm that the content you expect is in the HTML before you store it.

### Option 4: Managed scraping services

ScrapingBee, Bright Data, Oxylabs and Apify run the browsers, rotate the proxies and handle the challenges. You send a URL and get back HTML or JSON.

You pay per request and have less control over how the service treats the target site. The legal responsibility for the data stays with you. Use my checklist in the [anti-bot APIs section](#anti-bot-apis-two-opposite-products) to compare providers.

## Running the collection as a pipeline

To collect more than a few pages, I'd use a queue to control concurrency and retries.

### Request queue with retry logic

This queue runs two jobs at a time and calls \`collectPage\` from [Option 3](#option-3-headless-browser-automation), so every attempt goes through the \`robots.txt\` check and rate limiter. It retries network errors, 429s and server errors, and writes one line per attempt to \`crawl-log.jsonl\`.

\`\`\`javascript
import { appendFile } from 'node:fs/promises';

function logAttempt(entry) {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  return appendFile('crawl-log.jsonl', line + '\\n');
}

class ScrapeQueue {
  constructor(fetchPage, { concurrency = 2, attempts = 3, backoffMs = 5000 } = {}) {
    Object.assign(this, { fetchPage, concurrency, attempts, backoffMs });
    this.queue = [];
    this.active = 0;
  }

  add(url) {
    return new Promise((resolve, reject) => {
      this.queue.push({ url, resolve, reject });
      this.process();
    });
  }

  process() {
    while (this.active < this.concurrency && this.queue.length > 0) {
      const job = this.queue.shift();
      this.active++;
      this.execute(job.url)
        .then(job.resolve, job.reject)
        .finally(() => {
          this.active--;
          this.process();
        });
    }
  }

  async execute(url) {
    for (let attempt = 1; ; attempt++) {
      let failure;
      try {
        const page = await this.fetchPage(url);
        await logAttempt({ url, attempt, status: page.status });
        return page;
      } catch (err) {
        failure = err;
      }
      await logAttempt({ url, attempt, status: failure.status, error: failure.message });
      if (failure.retryable === false || attempt >= this.attempts) throw failure;
      // Exponential backoff: 5s, then 10s
      await new Promise((r) => setTimeout(r, this.backoffMs * 2 ** (attempt - 1)));
    }
  }
}

const queue = new ScrapeQueue(collectPage);
const results = await Promise.allSettled([
  queue.add('https://example.com/'),
  queue.add('https://example.org/'),
]);
\`\`\`

### What to add before production

**Keep concurrency low.** For most targets, I'd stay under five concurrent requests.

**Separate collection from parsing.** Store the raw HTML first and parse it in a later step. \`collectPage\` returns the HTML with its URL, status and timestamp, so you can fix a parser bug and reprocess the pages without fetching them again.

**Keep the crawl log.** It records the time, URL, attempt number, status and error for each attempt, including pages skipped because of \`robots.txt\` or an earlier refusal. If someone questions how you collected the data, it shows your request rate and where you stopped.

**Watch for site redesigns.** Set an alert for when a selector returns nothing or an unexpected format, or you will store bad data without noticing.

## Consider the site and its users

Public data can still be sensitive once you combine it. A profile of everything a person has posted reveals more than any single post, so collect only what you need.

If your business depends on another company's data, ask about a license, an affiliate partnership or API access. A site that keeps blocking you is an unreliable source.

## Common questions about anti-bot systems

**What is anti-bot security in web scraping?** It is the set of checks a site runs to tell people from programs. It is why a request that works in a browser can fail from code.

**Which web scraping APIs handle JavaScript rendering and anti-bot protection?** Most large scraping APIs advertise both. Hard targets show the differences, so test your shortlist against your own URLs using my checklist in the [anti-bot APIs section](#anti-bot-apis-two-opposite-products).

**Can a bot detection platform allow exceptions for specific traffic?** Yes. Site owners can usually allowlist verified bots such as search engine crawlers, partner IP ranges or specific paths. If you need regular access, asking the owner for an exception or an API is often faster than engineering around the protection.

**How can I scrape websites without getting detected?** No setup stays undetected for long, because vendors keep updating their checks. To lower your block rate, collect only what you need, browse at a human pace and use a browser profile whose signals agree. Use an official API where one exists.

## What I'd do before building

1. Look for an official API, a licensed feed or an open dataset. If one has the data, you avoid detection.
2. Read the target's terms and \`robots.txt\`, and check the data for personal information and copyrighted content.
3. If the site uses one of the anti-bot systems above, talk to a lawyer before you try to get past it. The DMCA cases against SerpApi show that the bypass itself can be the claim.
4. Run \`checkBrowserSignals()\` on your own setup so you know what a site can see.
5. Start with one request every five seconds, log every attempt, and stop when the site refuses.
`,o=`---
title: "How to Write Product-Led Content That Engineers Actually Respect"
summary: "Lead with the problem, prove credibility with working code, introduce the product honestly, and measure activation—not pageviews. A full guide to product-led content engineers trust."
date: 2026-05-24
tags: [Product-Led Content, B2B SaaS, Developers, Writing, SEO]
---
Product-led content for developers fails when it reads like marketing wearing a technical costume. Engineers pattern-match against filler instinctively. A single paragraph of unsupported claims or a code sample that would never run in production, and the tab closes.

Writing product-led content that earns developer trust requires a specific editorial discipline: lead with the technical problem, prove you understand the environment, introduce the product only after you have established credibility, and never overstate what the product does. This guide covers how to structure, write, optimize, and distribute product-led technical content that converts engineers without alienating them.

## TL;DR

- Start every piece with a real technical problem, ideally with code or terminal output the reader recognizes from their own workflow.
- Build credibility by demonstrating the standard open-source approach before introducing your product.
- When the product enters the narrative, show exactly what it replaces, how many lines of code it saves, and what tradeoffs it introduces.
- Never hide limitations. Engineers trust content that states what the product does not do.
- Structure content so each section answers a standalone question an engineer might search for, serving both SEO and AI engine optimization.
- Distribute through developer communities by contributing genuine value, not dropping links.
- Measure success through technical engagement signals (GitHub stars, repo clones, docs visits, signup-to-API-call conversion) rather than pageviews alone.

## Why Standard Marketing Content Fails With Engineering Audiences

Engineers evaluate content the same way they evaluate code: by looking for correctness, completeness, and honesty about tradeoffs. Marketing content typically optimizes for persuasion, which prioritizes different qualities: emotional resonance, brand consistency, and calls to action.

The disconnect creates specific failure modes.

**Vague benefit claims without evidence.** Sentences like "our platform enables seamless scalability for modern cloud-native architectures" say nothing falsifiable. An engineer reads that and wonders what "seamless" means, what the platform actually does at the infrastructure level, and whether the writer has ever deployed anything to production.

**Code samples that would not compile.** Placeholder code with \`// ... your logic here\` comments, outdated API syntax, or frameworks used incorrectly signals that the writer is not a practitioner. Engineers read code samples the way copy editors read prose: they notice every error.

**Omitted tradeoffs.** Every technical decision involves tradeoffs. A product that claims zero downsides triggers immediate skepticism. Engineers know from experience that faster writes mean slower reads, simpler APIs mean less flexibility, and managed services mean less control. Omitting these realities damages credibility faster than acknowledging them.

**Feature lists without context.** "Supports GraphQL, REST, gRPC, WebSockets, and Server-Sent Events" means nothing without explaining when you would choose each, what the implementation looks like, and where the boundaries are. A feature list is marketing. A feature comparison with code examples and benchmarks is engineering content.

Understanding these failure modes is the prerequisite. The rest of this guide addresses how to avoid each one.

## Lead With the Problem, Not the Product

The first three scroll-lengths determine whether an engineer continues reading. If those scrolls contain introductory filler, value propositions, or company context, the reader leaves.

Start with the problem. Concretely.

### Show the Error, Not the Abstract

Compare these two openings for an article about a dependency resolution tool:

**Opening A (loses the engineer):**

> In contemporary enterprise development environments, managing complex dependency trees across distributed microservices architectures requires sophisticated tooling that can adapt to evolving ecosystems...

**Opening B (earns three more minutes of attention):**

\`\`\`bash
$ npm install @company/auth-sdk
npm ERR! ERESOLVE could not resolve
npm ERR! peer react@"^17.0.0" from @company/auth-sdk@2.1.0
npm ERR! node_modules/@company/auth-sdk
npm ERR!   @company/auth-sdk@"^2.1.0" from the root project
npm ERR! Could not resolve dependency:
npm ERR! peer react@"^17.0.0" from @company/auth-sdk@2.1.0
\`\`\`

Opening B works because the reader has seen that error. They have spent 45 minutes debugging peer dependency conflicts. The article immediately establishes a shared context that no amount of abstract positioning can replicate.

### The "Yesterday's Bug" Test

Before writing an introduction, ask: would a developer read this opening and think "I dealt with exactly this last week"? If the answer is no, the opening is too abstract. Find a more specific entry point.

Good entry points include terminal errors with specific error codes, stack traces from real failure scenarios, performance metrics that reveal a bottleneck (e.g., "p99 latency hit 1200ms after we crossed 500 concurrent connections"), and architecture diagrams showing where systems break under specific conditions.

Every product-led article should pass this test. The product is not the story. The problem is the story. The product is one resolution to that story.

## Structuring the Product Introduction: Context, Breaking Point, Pivot

Once the problem is established, the article needs a narrative arc that introduces the product naturally rather than abruptly. The structure that works consistently follows three stages.

### Stage 1: The Context (Build With Open-Source Defaults)

Show the reader how to solve the problem using standard, well-known tools. If you are writing for a database product, build the example with raw SQL or a popular ORM. If you are writing for an auth platform, start with a hand-rolled JWT implementation—or walk through [fine-grained RBAC in React](/blog/post-rbac-react) before you introduce your SDK.

This stage accomplishes two things. First, it proves the writer understands the ecosystem the reader works in. Second, it makes the product introduction feel like a natural progression rather than a sales pitch.

\`\`\`javascript
// Hand-rolled rate limiter using Redis
import Redis from 'ioredis';

const redis = new Redis();

async function rateLimit(userId, limit, windowSecs) {
  const key = \`rate:\${userId}\`;
  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, windowSecs);
  }

  if (current > limit) {
    const ttl = await redis.ttl(key);
    throw new RateLimitError(\`Rate limit exceeded. Retry after \${ttl}s\`);
  }

  return { remaining: limit - current, resetIn: await redis.ttl(key) };
}
\`\`\`

This is real, functional code. The reader can see the logic, understand the approach, and evaluate it against their own implementation.

### Stage 2: The Breaking Point (Where the Standard Approach Cracks)

Every hand-rolled solution has scaling limits. Identify the specific scenario where the open-source approach becomes painful and describe it with precision.

For the rate limiter example, the breaking points might be:

- The simple counter does not handle sliding windows, so a user who makes 100 requests in the last second of one window gets another 100 in the first second of the next.
- Distributed deployments with multiple Redis instances require synchronization logic that triples the code complexity.
- Adding per-endpoint limits, IP-based limits, and organization-level quotas turns the 15-line function into a 200-line module with its own test suite.

Show the code growing. Let the reader watch the complexity accumulate:

\`\`\`javascript
// Six months later: the "simple" rate limiter
async function rateLimit(userId, endpoint, orgId, ip, config) {
  // Check user-level limit
  const userKey = \`rate:user:\${userId}:\${endpoint}\`;
  // Check org-level limit
  const orgKey = \`rate:org:\${orgId}:\${endpoint}\`;
  // Check IP-level limit
  const ipKey = \`rate:ip:\${ip}\`;
  // Sliding window implementation
  const now = Date.now();
  const windowStart = now - config.windowMs;

  // ... 180 more lines handling edge cases,
  //     distributed sync, and fallback logic
}
\`\`\`

The reader who has lived through this complexity growth nods and keeps reading.

### Stage 3: The Pivot (Introduce the Product Honestly)

Now the product enters the narrative. The reader understands the problem, has seen the standard approach, and recognizes the pain of scaling it. The product earns its introduction.

\`\`\`javascript
// After: using the product's SDK
import { RateLimiter } from '@yourproduct/sdk';

const limiter = new RateLimiter({
  backend: 'redis',
  rules: [
    { scope: 'user', limit: 100, window: '1m', strategy: 'sliding' },
    { scope: 'org',  limit: 5000, window: '1h', strategy: 'sliding' },
    { scope: 'ip',   limit: 50, window: '1m', strategy: 'fixed' },
  ],
});

// In your middleware
app.use(async (req, res, next) => {
  try {
    await limiter.check({
      userId: req.user.id,
      orgId: req.user.orgId,
      ip: req.ip,
      endpoint: req.path,
    });
    next();
  } catch (err) {
    if (err instanceof RateLimitExceeded) {
      res.set('Retry-After', err.retryAfter);
      return res.status(429).json({ error: err.message });
    }
    next(err);
  }
});
\`\`\`

The comparison speaks for itself. Two hundred lines of hand-rolled logic replaced by a configuration object and a middleware call. The reader can evaluate exactly what the product does and what abstraction layer it provides.

### What to Include After the Pivot

The product introduction is not the end of the article. After showing the SDK integration, cover:

**What the product abstracts away.** Explain what happens under the hood. Engineers want to know whether the sliding window uses a sorted set, a token bucket, or a leaky bucket algorithm. Transparency about internals builds trust.

**What the product does not do.** State limitations explicitly. "The SDK handles rate limiting logic but does not manage Redis cluster failover. You still need to configure Redis Sentinel or a managed Redis provider for high availability." This sentence does more for credibility than three paragraphs of feature marketing.

**Configuration options with explanations.** Do not just list parameters. Explain when you would change each default and what the consequences are. "The \`strategy\` field defaults to \`sliding\`. Use \`fixed\` for endpoints where burst tolerance is acceptable, since fixed windows use fewer Redis operations per check."

**Benchmarks with methodology.** If you claim performance improvements, show the benchmark setup: hardware specs, concurrency levels, sample sizes, and measurement tools. "Measured on a 2-core VM with 4GB RAM, 1000 concurrent clients, using wrk2 with a fixed-rate schedule. Median latency: 2.3ms. p99: 8.1ms." Engineers who have published benchmarks know that methodology matters more than numbers.

## Writing Code Samples That Engineers Trust

Code quality in product-led content is a proxy for product quality. Engineers reason (often correctly) that a company unable to produce accurate code samples in their own blog posts probably has similar quality issues in their SDK.

### Rules for Production-Quality Code Samples

**Every sample must run.** Copy the code from your article, paste it into a fresh project with the documented dependencies, and verify it compiles and produces the described output. Automate this verification in CI if you publish frequently.

**Use current versions.** Specify the versions of every dependency in a comment or a companion \`package.json\` / \`requirements.txt\` snippet. Nothing erodes trust faster than a tutorial that fails because it was written against an API version that was deprecated eight months ago.

**Handle errors.** Code samples that omit error handling teach bad practices and signal that the writer prioritizes brevity over correctness. Include try/catch blocks, null checks, and error responses. If the error handling would genuinely make the sample too long, extract it into a separate "Error Handling" subsection rather than deleting it.

**Use realistic data.** Replace \`foo\`, \`bar\`, and \`test123\` with plausible values. \`userId: 'usr_8832'\` is more convincing than \`userId: 'test'\`. Realistic data helps the reader mentally map the sample to their own codebase.

**Show the full file when it matters.** For critical integration code (middleware setup, SDK initialization, config files), show the entire file including imports and exports. Engineers should not have to guess which imports a sample needs.

\`\`\`typescript
// Complete file: middleware/rateLimiter.ts
import { RateLimiter, RateLimitExceeded } from '@yourproduct/sdk';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

const limiter = new RateLimiter({
  backend: process.env.REDIS_URL,
  rules: [
    { scope: 'user', limit: 100, window: '1m', strategy: 'sliding' },
    { scope: 'ip',   limit: 50, window: '1m', strategy: 'fixed' },
  ],
});

export async function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await limiter.check({
      userId: req.user?.id ?? 'anonymous',
      ip: req.ip,
      endpoint: req.path,
    });

    res.set('X-RateLimit-Remaining', String(result.remaining));
    res.set('X-RateLimit-Reset', String(result.resetIn));
    next();
  } catch (err) {
    if (err instanceof RateLimitExceeded) {
      logger.warn('Rate limit exceeded', {
        userId: req.user?.id,
        ip: req.ip,
        endpoint: req.path,
      });
      res.set('Retry-After', String(err.retryAfter));
      return res.status(429).json({
        error: 'Too many requests',
        retryAfter: err.retryAfter,
      });
    }
    next(err);
  }
}
\`\`\`

### Language Selection

Write code samples in the language your primary audience uses. If your product's largest user segment writes TypeScript, write TypeScript. If they use Python, write Python. Providing samples in multiple languages is valuable but secondary to getting the primary language right.

When offering multi-language samples, maintain quality parity. A polished TypeScript sample paired with a hastily translated Python sample suggests the product team does not take Python support seriously. If you cannot invest in quality for a secondary language, omit it and note that additional language examples are available in the documentation.

## SEO for Technical Content: Authority Over Keyword Volume

Engineers search differently than general audiences. Their queries are longer, more specific, and often include exact error messages, CLI commands, or API method names. Keyword strategy for developer content should reflect these patterns.

### Target Problem-Specific Long-Tail Queries

General keywords like "rate limiting" or "API security" are competitive and attract broad audiences. Developer-specific queries reveal higher purchase intent and technical engagement:

- "express rate limiter redis sliding window"
- "429 too many requests retry-after header implementation"
- "distributed rate limiting multiple node instances"
- "rate limit per user per endpoint nodejs"

Each of these queries describes a specific technical scenario. An article that answers one of them thoroughly will rank for dozens of related variations through semantic coverage.

### Heading Structure That Serves Search and Skimmability

Engineers scan headings to decide whether an article is worth reading. Each H2 and H3 should communicate enough information that a reader scanning the table of contents can locate the section relevant to their problem.

**Weak headings (common in marketing content):**
- "The Solution"
- "How It Works"
- "Getting Started"

**Stronger headings (describe the specific content):**
- "Replacing Hand-Rolled Rate Limiting With the SDK"
- "Configuring Sliding Window vs. Fixed Window Strategies"
- "Handling Rate Limit Errors in Express Middleware"

Stronger headings also naturally incorporate keyword variations without repetition, which is the core of heading-level SEO for technical content.

### Topical Authority Through Content Clusters

A single article, no matter how comprehensive, builds limited search authority. Topical authority comes from publishing a cluster of related content that covers a subject from multiple angles.

For a rate limiting product, a content cluster might include:

- A conceptual guide explaining rate limiting algorithms (token bucket, leaky bucket, sliding window, fixed window)
- A tutorial building rate limiting from scratch in Express
- A comparison of rate limiting libraries in the Node.js ecosystem
- A deep dive into Redis data structures for rate limiting (sorted sets vs. counters vs. streams)
- A production incident postmortem about what happens when rate limiting fails
- A reference guide covering the product's rate limiting configuration options

Each piece links to the others. Each targets a different search intent. Together, they tell search engines that your domain has comprehensive coverage of rate limiting as a topic, which lifts rankings across the entire cluster.

### Internal Linking Strategy

Link from conceptual content to tutorials, from tutorials to product documentation, and from documentation to API references. Avoid linking from the introduction paragraph of any article (crawlers should focus on the page's primary topic first). Place internal links where they provide genuine navigational value: at the point in the text where a reader might want to go deeper on a subtopic. On this site, that means cross-linking related guides—for example, [RBAC in React](/blog/post-rbac-react) for authorization examples and [modern anti-bot systems](/blog/post-anti-bot-scraping) when the topic touches scraping infrastructure.

## AI Engine Optimization (AEO) for Developer Content

As AI-powered search (ChatGPT, Perplexity, Google AI Overviews) increasingly mediates how developers find information, content structure needs to serve machine comprehension alongside human readability.

### One Concept Per Paragraph

AI engines extract information at the paragraph level. A paragraph that covers two distinct concepts forces the AI to either split the paragraph (losing context) or attribute both concepts to a single chunk (reducing precision). Keep each paragraph focused on a single idea.

### Eliminate Ambiguous References

Pronouns like "this" and "that" without a clear noun referent create ambiguity for both humans and AI parsers. Instead of "This can cause issues in production," write "This connection pooling behavior can cause issues in production." The additional specificity costs a few characters and prevents misattribution.

### Structure Sections as Self-Contained Answer Chunks

Each H2 or H3 section should be comprehensible without reading the rest of the article. AI engines frequently extract individual sections as answers to specific queries. A section titled "Configuring Sliding Window Rate Limits" should contain enough context about what sliding windows are, how to configure them, and what the configuration options mean to function as a standalone answer.

### Use Structured Data Where Possible

For content that compares multiple tools or approaches, tables structure information more clearly than prose for both AI extraction and human scanning:

| Strategy | Burst Tolerance | Redis Operations | Best For |
| --- | --- | --- | --- |
| Fixed Window | High (window boundary) | 1 INCR + 1 EXPIRE | Low-traffic internal APIs |
| Sliding Window | Low | 1 ZADD + 1 ZREMRANGEBYSCORE + 1 ZCARD | User-facing public APIs |
| Token Bucket | Configurable | 2 GETs + 1 SET | APIs with variable traffic patterns |

## Distributing Product-Led Content in Developer Communities

Publishing is half the work. Distribution in developer communities requires a different approach than social media marketing.

### Hacker News and Reddit

Both platforms penalize overt self-promotion. An article titled "How Our Product Solves X" will be flagged or downvoted. An article titled "How We Solved X at Scale (With Benchmarks)" will be read and discussed, even if a product is mentioned inside.

When submitting, use the original article title without modification. Do not add promotional framing in the submission title. Participate in the comment thread by answering technical questions, acknowledging limitations, and engaging with criticism constructively. A founder or engineer responding transparently to "what about edge case Y?" in the comments generates more trust than the article itself.

### Dev.to, Hashnode, and Technical Blogs

Cross-posting on developer platforms extends reach, but always set the canonical URL to your original publication to avoid SEO dilution. Adapt the content slightly for each platform's conventions (Dev.to readers expect a more conversational tone; Hashnode readers expect thorough technical depth).

### Documentation as Distribution

The highest-converting developer content often lives in product documentation rather than a blog. A well-written "Getting Started" guide, an integration tutorial, or a migration guide from a competitor does more for conversion than any blog post because the reader is already evaluating the product.

Treat documentation as first-class content. Apply the same editorial standards, code quality checks, and SEO optimization to docs as you do to blog posts.

## Measuring What Matters: Metrics for Developer Content

Pageviews measure reach. They do not measure whether the content influenced a technical decision.

**Better signals for developer content:**

**Documentation visits after blog reads.** If a reader moves from your blog post to your API reference or quickstart guide, they are evaluating the product. Track this journey using UTM parameters or referrer analysis.

**GitHub engagement.** If your article links to a sample repository, track stars, forks, and clones. A clone indicates someone pulled the code to run it locally, which is a stronger intent signal than a star.

**Time on page above a threshold.** An engineer spending seven minutes on a 2,500-word technical article is reading it. An engineer spending 30 seconds bounced. Segment time-on-page data by content type to understand which formats hold attention.

**Signup-to-API-call conversion.** The metric that matters most for product-led content is whether readers who arrived through a specific article activated the product. Track signups attributed to content and then measure how many of those signups made their first API call within 48 hours.

**Developer survey feedback.** Ask new users "how did you hear about us?" during onboarding. Unprompted mentions of specific blog posts or tutorials provide qualitative signal that quantitative metrics miss.

## Common Mistakes in Developer Product-Led Content

Even experienced content teams make recurring errors when writing for engineers. Knowing these patterns helps avoid them.

**The "magic wand" product introduction.** The article jumps from "here is a hard problem" directly to "our product solves it effortlessly." Without showing the standard approach first, the product introduction feels unearned and the claim of effortlessness feels unsubstantiated.

**Outdated framework versions.** A React tutorial using class components in 2026, a Node.js guide using callbacks instead of async/await, or a Python example using \`requests\` when \`httpx\` is the modern standard all signal that the content has not been maintained. Engineers notice.

**Ignoring the "build vs. buy" question.** Engineers are trained to evaluate whether they should build a solution themselves or adopt a third-party tool. Product-led content that does not address this question directly leaves the reader to answer it on their own, often unfavorably. State clearly what building the solution yourself costs in engineering time, maintenance burden, and edge-case coverage.

**Corporate tone in technical content.** Phrases like "we are excited to announce," "our industry-leading platform," and "unlock the full potential of" are corporate voice markers that signal marketing authorship. Technical content should sound like it was written by an engineer explaining something to a peer. First person is fine. Informal phrasing is fine. Unsupported superlatives are not.

**No follow-up path.** The article ends with "check out our docs!" but does not link to the specific documentation page that continues where the article left off. Provide a direct link to the relevant quickstart, API reference, or integration guide. Reduce the distance between reading and trying.

## Building a Product-Led Content Strategy That Engineers Respect

Product-led content earns developer trust through a consistent editorial standard: real problems, working code, honest tradeoffs, and a product introduction that follows naturally from the technical narrative. Execution matters more than volume. One deeply technical, well-structured article per month outperforms four shallow pieces that engineers scan and dismiss.

Start every piece with the "yesterday's bug" test. Build credibility with open-source defaults before introducing the product. Show code that runs. State limitations before the reader discovers them. Optimize for the specific, long-tail queries that developers actually search for. Distribute through communities by contributing value, not links. Measure activation, not pageviews.

The companies that win developer trust through content are the ones that treat their blog with the same engineering rigor they apply to their product.
`,a=`---
title: "Building Fine-Grained Role Based Access Control (RBAC) in React Apps"
summary: "Architect permission-based RBAC in React: context checkers, Guard components, protected routes, server middleware, multi-tenant orgs, and tests—with Permify-ready patterns."
date: 2026-05-18
tags: [Security, RBAC, React, TypeScript, Permify]
---
Enterprise SaaS applications demand more than a binary authenticated/unauthenticated gate. A billing manager shouldn't see the user management panel. An editor shouldn't trigger destructive database operations. A viewer shouldn't even see the button that does it.

This guide covers how to architect a fine-grained, permission-based access control system in React that scales from a three-person startup to a multi-tenant enterprise product. We'll build every layer: the permission model, the React context, declarative guard components, protected routes, API-layer enforcement, and testing strategies.

## TL;DR

- Map roles to permissions on the server and send a flat \`permissions\` array to the client.
- Build a React context that exposes \`hasPermission\`, \`hasAnyPermission\`, and \`hasAllPermissions\` checkers, memoized to prevent unnecessary re-renders.
- Use a declarative \`<Guard>\` component to show or hide UI elements based on those permissions.
- Protect entire routes with a \`<ProtectedRoute>\` wrapper that redirects unauthorized users.
- Filter sidebar navigation so users only see links they can access.
- Block the app render until permissions load to prevent flicker.
- Mirror every client-side check with server-side middleware, because frontend RBAC controls the experience while the server controls actual access.
- For multi-tenant apps, resolve permissions per organization.
- Refresh permissions periodically or via server-sent events to handle mid-session revocations.
- Test every layer with a permission matrix covering wildcards, compound checks, and org switching.

## Why Permissions Matter More Than Role Checks

Most RBAC tutorials start with code like this:

\`\`\`tsx
// Fragile: breaks every time your role taxonomy changes
if (user.role === 'admin') {
  return <DeleteButton />;
}
\`\`\`

This creates a direct coupling between your UI logic and your organizational hierarchy. When product requirements add a "Billing Manager" role next quarter, you'll grep through every component that checks for \`'admin'\` and decide whether billing managers should also see that button.

The fix is to introduce a layer of indirection. Roles map to permissions. UI components check permissions.

\`\`\`
Role: Admin       → permissions: ['posts:*', 'users:*', 'billing:*']
Role: Editor      → permissions: ['posts:create', 'posts:update', 'posts:publish']
Role: Viewer      → permissions: ['posts:read']
Role: BillingMgr  → permissions: ['billing:read', 'billing:write', 'invoices:export']
\`\`\`

Adding a new role becomes a configuration change, not a code change. Your components never reference role strings directly.

## Designing the RBAC Permission Model

Design your permission strings as \`resource:action\` pairs. This convention is borrowed from systems like AWS IAM and Casbin, and it scales cleanly.

\`\`\`typescript
// permissions.ts
export const PERMISSIONS = {
  POSTS_CREATE: 'posts:create',
  POSTS_READ: 'posts:read',
  POSTS_UPDATE: 'posts:update',
  POSTS_DELETE: 'posts:delete',
  POSTS_PUBLISH: 'posts:publish',
  USERS_INVITE: 'users:invite',
  USERS_REMOVE: 'users:remove',
  USERS_EDIT_ROLE: 'users:edit-role',
  BILLING_READ: 'billing:read',
  BILLING_WRITE: 'billing:write',
  INVOICES_EXPORT: 'invoices:export',
  SETTINGS_MANAGE: 'settings:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
\`\`\`

Using a constants object with \`as const\` gives you autocomplete and type safety. Every permission check in your codebase references these constants, so a typo becomes a compile error instead of a silent authorization failure.

### Wildcard Permissions

For admin-level roles, supporting wildcard patterns avoids maintaining an ever-growing list:

\`\`\`typescript
// permission-utils.ts
export function matchesPermission(
  userPermissions: string[],
  required: string
): boolean {
  return userPermissions.some((p) => {
    if (p === required) return true;
    // Wildcard: 'posts:*' matches 'posts:delete'
    if (p.endsWith(':*')) {
      const prefix = p.slice(0, -1); // 'posts:'
      return required.startsWith(prefix);
    }
    // Super-admin wildcard
    if (p === '*') return true;
    return false;
  });
}
\`\`\`

### The User Model

Your API should return permissions directly on the user object. Whether you compute them server-side from role assignments, pull them from a policy engine like [Permify](https://permify.co/) or OpenFGA, or hardcode them during development, the frontend always receives a flat array. If you document that integration as [product-led content](/blog/post-product-led-content), lead with the permission model before the vendor SDK.

\`\`\`json
{
  "id": "usr_9921",
  "name": "Fimber Elemuwa",
  "role": "Editor",
  "permissions": ["posts:create", "posts:update", "posts:publish"],
  "orgId": "org_1134"
}
\`\`\`

The \`role\` field remains useful for display purposes (showing "Editor" in the profile badge), but no UI branching logic should depend on it.

With the permission model and user shape defined, the next step is wiring these permissions into React's component tree so any component can check access.

## Building the React Auth Context for Permission Checks

The auth context serves two purposes: store the authenticated user and expose a permission-checking function that any component can call.

\`\`\`typescript
// AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { matchesPermission } from './permission-utils';

interface User {
  id: string;
  name: string;
  role: string;
  permissions: string[];
  orgId: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  hasPermission: (perm: string) => boolean;
  hasAnyPermission: (...perms: string[]) => boolean;
  hasAllPermissions: (...perms: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  hasPermission: () => false,
  hasAnyPermission: () => false,
  hasAllPermissions: () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Auth fetch failed:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  const hasPermission = useCallback(
    (perm: string) => {
      if (!user) return false;
      return matchesPermission(user.permissions, perm);
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (...perms: string[]) => perms.some((p) => hasPermission(p)),
    [hasPermission]
  );

  const hasAllPermissions = useCallback(
    (...perms: string[]) => perms.every((p) => hasPermission(p)),
    [hasPermission]
  );

  const value = useMemo(
    () => ({ user, isLoading, hasPermission, hasAnyPermission, hasAllPermissions }),
    [user, isLoading, hasPermission, hasAnyPermission, hasAllPermissions]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
\`\`\`

Three things worth noting:

1. **\`useCallback\` on permission checkers** prevents child components from re-rendering when unrelated state changes in the provider. Without this, every component calling \`useAuth()\` re-renders on every provider state update.
2. **\`useMemo\` on the context value** prevents the provider from creating a new object reference on every render, which would invalidate every consumer.
3. **\`hasAnyPermission\` and \`hasAllPermissions\`** handle real-world cases where a single button requires multiple permissions, or a section should be visible to anyone with at least one of several permissions.

The context gives every component access to permission checks. The next piece is a reusable wrapper that translates those checks into conditional rendering.

## The Declarative Permission Guard Component

A declarative \`<Guard>\` component replaces scattered \`if\` statements throughout your JSX.

\`\`\`tsx
// Guard.tsx
import React from 'react';
import { useAuth } from './AuthContext';

interface GuardProps {
  /** Single permission required */
  permission?: string;
  /** Show if user has ANY of these permissions */
  anyOf?: string[];
  /** Show if user has ALL of these permissions */
  allOf?: string[];
  /** Rendered when the user lacks the required permission(s) */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const Guard: React.FC<GuardProps> = ({
  permission,
  anyOf,
  allOf,
  fallback = null,
  children,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth();

  let authorized = false;

  if (permission) {
    authorized = hasPermission(permission);
  } else if (anyOf) {
    authorized = hasAnyPermission(...anyOf);
  } else if (allOf) {
    authorized = hasAllPermissions(...allOf);
  }

  if (!authorized) return <>{fallback}</>;
  return <>{children}</>;
};
\`\`\`

### Usage Examples

**Single permission gate:**

\`\`\`tsx
<Guard permission={PERMISSIONS.POSTS_DELETE}>
  <button className="bg-red-600 text-white px-4 py-2 rounded">
    Delete Post
  </button>
</Guard>
\`\`\`

**Show a section if the user has any content-editing permission:**

\`\`\`tsx
<Guard anyOf={[PERMISSIONS.POSTS_CREATE, PERMISSIONS.POSTS_UPDATE]}>
  <EditorToolbar />
</Guard>
\`\`\`

**Require multiple permissions simultaneously:**

\`\`\`tsx
<Guard
  allOf={[PERMISSIONS.BILLING_READ, PERMISSIONS.INVOICES_EXPORT]}
  fallback={<UpgradeBanner />}
>
  <InvoiceExportPanel />
</Guard>
\`\`\`

**Disable instead of hide** (useful when you want users to know a feature exists):

\`\`\`tsx
const { hasPermission } = useAuth();

<button
  disabled={!hasPermission(PERMISSIONS.POSTS_PUBLISH)}
  title={
    hasPermission(PERMISSIONS.POSTS_PUBLISH)
      ? 'Publish this post'
      : 'You need publishing permissions'
  }
  className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-40 disabled:cursor-not-allowed"
>
  Publish
</button>
\`\`\`

Guards cover individual elements within a page. However, some pages should be entirely inaccessible to certain users, which requires enforcement at the routing layer.

## Route-Level Access Control in React Router

### With React Router v6+

\`\`\`tsx
// ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  permission?: string;
  anyOf?: string[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permission,
  anyOf,
  redirectTo = '/unauthorized',
}) => {
  const { user, isLoading, hasPermission, hasAnyPermission } = useAuth();

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const authorized = permission
    ? hasPermission(permission)
    : anyOf
      ? hasAnyPermission(...anyOf)
      : true;

  if (!authorized) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};
\`\`\`

Wire it into your router configuration:

\`\`\`tsx
// AppRouter.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },

      // Any authenticated user can access
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'profile', element: <Profile /> },
        ],
      },

      // Only users with billing permissions
      {
        element: <ProtectedRoute permission={PERMISSIONS.BILLING_READ} />,
        children: [
          { path: 'billing', element: <BillingDashboard /> },
          { path: 'billing/invoices', element: <InvoiceList /> },
        ],
      },

      // Content management section
      {
        element: (
          <ProtectedRoute
            anyOf={[PERMISSIONS.POSTS_CREATE, PERMISSIONS.POSTS_UPDATE]}
          />
        ),
        children: [
          { path: 'posts', element: <PostList /> },
          { path: 'posts/new', element: <PostEditor /> },
          { path: 'posts/:id/edit', element: <PostEditor /> },
        ],
      },

      // Admin-only
      {
        element: <ProtectedRoute permission={PERMISSIONS.USERS_INVITE} />,
        children: [
          { path: 'admin/users', element: <UserManagement /> },
        ],
      },

      { path: 'unauthorized', element: <UnauthorizedPage /> },
    ],
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;
\`\`\`

### Navigation Filtering

Your sidebar shouldn't show links to pages the user can't access. Build a navigation config that declares required permissions:

\`\`\`tsx
// nav-config.ts
interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType;
  permission?: string;
  anyOf?: string[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: HomeIcon },
  { label: 'Posts', path: '/posts', icon: FileTextIcon, permission: PERMISSIONS.POSTS_READ },
  { label: 'Billing', path: '/billing', icon: CreditCardIcon, permission: PERMISSIONS.BILLING_READ },
  { label: 'Team', path: '/admin/users', icon: UsersIcon, permission: PERMISSIONS.USERS_INVITE },
  { label: 'Settings', path: '/settings', icon: SettingsIcon, permission: PERMISSIONS.SETTINGS_MANAGE },
];
\`\`\`

\`\`\`tsx
// Sidebar.tsx
export const Sidebar: React.FC = () => {
  const { hasPermission, hasAnyPermission } = useAuth();

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.permission && !item.anyOf) return true;
    if (item.permission) return hasPermission(item.permission);
    if (item.anyOf) return hasAnyPermission(...item.anyOf);
    return false;
  });

  return (
    <nav>
      {visibleItems.map((item) => (
        <NavLink key={item.path} to={item.path}>
          <item.icon />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
\`\`\`

Route guards and navigation filtering handle the "what" of access control. But both depend on permissions being loaded before the first render, which introduces a timing problem.

## Preventing Permission Loading Flicker in React

Without a loading gate, the app renders briefly with default (unauthorized) state before permissions arrive, causing UI elements to flicker in and out. The fix is an \`AuthGate\` component that blocks the render tree until the permission fetch completes:

\`\`\`tsx
// App.tsx
export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AuthGate>
        <AppRouter />
      </AuthGate>
    </AuthProvider>
  );
};

// AuthGate.tsx
const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <FullPageSpinner />;  // or a skeleton layout
  }

  return <>{children}</>;
};
\`\`\`

This loading gate guarantees that no route or component renders until the permission data is available. The app transitions from a loading state directly to the fully authorized view, with no intermediate flicker.

Everything covered so far lives on the client. That layer shapes the user experience, but it cannot enforce security on its own.

## Server-Side Permission Enforcement

Frontend RBAC controls visibility and user experience. It does not enforce security. Every permission check in your React code must have a corresponding server-side check.

The reason is straightforward: any motivated user can open browser devtools, modify local state, or call your API directly. Client-side checks exist to build a good interface, not to protect data.

### API Middleware Pattern (Express Example)

\`\`\`typescript
// middleware/authorize.ts
export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user; // populated by auth middleware

    if (!user) {
      return res.status(401).json({ error: 'Unauthenticated' });
    }

    if (!matchesPermission(user.permissions, permission)) {
      return res.status(403).json({
        error: 'Forbidden',
        required: permission,
      });
    }

    next();
  };
}

// routes/posts.ts
router.delete(
  '/posts/:id',
  requirePermission('posts:delete'),
  async (req, res) => {
    await postService.delete(req.params.id);
    res.status(204).send();
  }
);
\`\`\`

### Handling 403 Responses on the Client

When server-side checks reject a request, your frontend should handle it gracefully:

\`\`\`typescript
// api-client.ts
const apiClient = {
  async request<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (res.status === 403) {
      // Permission was revoked or client state is stale
      throw new PermissionError('You no longer have access to this action');
    }

    if (!res.ok) {
      throw new ApiError(res.status, await res.text());
    }

    return res.json();
  },
};
\`\`\`

Pair this with an error boundary or toast notification so users see a clear message instead of a silent failure.

The patterns above work for single-workspace applications. Multi-tenant SaaS products add another dimension: the same user can hold different roles across different organizations.

## Multi-Tenant RBAC: Per-Organization Permissions

Structure the user model to include per-organization membership data:

\`\`\`json
{
  "id": "usr_9921",
  "name": "Fimber Elemuwa",
  "activeOrgId": "org_1134",
  "memberships": [
    {
      "orgId": "org_1134",
      "role": "Admin",
      "permissions": ["posts:*", "users:*", "billing:*"]
    },
    {
      "orgId": "org_5567",
      "role": "Viewer",
      "permissions": ["posts:read"]
    }
  ]
}
\`\`\`

Your auth context resolves permissions based on the active organization:

\`\`\`typescript
const activePermissions = useMemo(() => {
  if (!user) return [];
  const membership = user.memberships.find(
    (m) => m.orgId === user.activeOrgId
  );
  return membership?.permissions ?? [];
}, [user]);
\`\`\`

When the user switches organizations, the permission set updates and the entire UI re-evaluates what's visible and accessible.

Whether single-tenant or multi-tenant, permissions can become stale during an active session. An admin might revoke access, or a user might upgrade their plan. The frontend needs a strategy for staying in sync.

## Permission Caching and Real-Time Refresh

Decide how stale you're willing to let permissions get, then pick the refresh strategy that matches.

### Periodic Refresh

\`\`\`typescript
useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch {
      // Silently retry on next interval
    }
  }, 5 * 60 * 1000); // Refresh every 5 minutes

  return () => clearInterval(interval);
}, []);
\`\`\`

### Event-Driven Refresh

For more responsive updates, listen for server-sent events or WebSocket messages:

\`\`\`typescript
useEffect(() => {
  const eventSource = new EventSource('/api/auth/permissions-stream');

  eventSource.addEventListener('permissions-updated', (event) => {
    const updated = JSON.parse(event.data);
    setUser((prev) => prev ? { ...prev, permissions: updated.permissions } : null);
  });

  return () => eventSource.close();
}, []);
\`\`\`

With the full RBAC system in place, the final engineering concern is verifying that every permission boundary works as expected.

## Testing React RBAC: Guards, Routes, and Permission Boundaries

### Unit Testing the Guard Component

\`\`\`tsx
// Guard.test.tsx
import { render, screen } from '@testing-library/react';
import { AuthContext } from './AuthContext';
import { Guard } from './Guard';

function renderWithPermissions(permissions: string[], ui: React.ReactElement) {
  const user = { id: '1', name: 'Test', role: 'Test', permissions, orgId: 'org_1' };
  return render(
    <AuthContext.Provider
      value={{
        user,
        isLoading: false,
        hasPermission: (p) => matchesPermission(permissions, p),
        hasAnyPermission: (...ps) => ps.some((p) => matchesPermission(permissions, p)),
        hasAllPermissions: (...ps) => ps.every((p) => matchesPermission(permissions, p)),
      }}
    >
      {ui}
    </AuthContext.Provider>
  );
}

test('renders children when user has the required permission', () => {
  renderWithPermissions(['posts:delete'], (
    <Guard permission="posts:delete">
      <button>Delete</button>
    </Guard>
  ));
  expect(screen.getByText('Delete')).toBeInTheDocument();
});

test('renders fallback when user lacks the required permission', () => {
  renderWithPermissions(['posts:read'], (
    <Guard permission="posts:delete" fallback={<span>No access</span>}>
      <button>Delete</button>
    </Guard>
  ));
  expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  expect(screen.getByText('No access')).toBeInTheDocument();
});

test('wildcard permission grants access', () => {
  renderWithPermissions(['posts:*'], (
    <Guard permission="posts:delete">
      <button>Delete</button>
    </Guard>
  ));
  expect(screen.getByText('Delete')).toBeInTheDocument();
});
\`\`\`

### Integration Testing Protected Routes

\`\`\`tsx
test('redirects to /unauthorized when permission is missing', () => {
  renderWithPermissions([], (
    <MemoryRouter initialEntries={['/billing']}>
      <Routes>
        <Route element={<ProtectedRoute permission="billing:read" />}>
          <Route path="/billing" element={<div>Billing Page</div>} />
        </Route>
        <Route path="/unauthorized" element={<div>Access Denied</div>} />
      </Routes>
    </MemoryRouter>
  ));
  expect(screen.getByText('Access Denied')).toBeInTheDocument();
});
\`\`\`

### Testing Matrix

Cover these scenarios systematically:

| Scenario | Expected Behavior |
| --- | --- |
| No permissions | All guarded elements hidden, all protected routes redirect |
| Single matching permission | Specific element visible, others remain hidden |
| Wildcard permission (\`posts:*\`) | All \`posts:*\` elements visible |
| Super-admin (\`*\`) | Everything visible |
| Permission revoked mid-session | UI updates after refresh cycle |
| Unauthenticated user | Redirect to login |
| Multi-tenant org switch | Permissions reflect the new organization |

As the number of roles and resources grows, maintaining permission mappings in application code becomes a bottleneck. External policy engines solve this by centralizing authorization logic outside your codebase.

## Integrating RBAC with Policy Engines (Permify, OpenFGA, Cerbos)

**[Permify](https://permify.co/)** provides a Google Zanzibar-inspired authorization service. You define relationships between resources and subjects, then query the engine to check access. Your frontend still receives a flat permission array, but the computation happens in Permify's engine rather than your API code. For editorial patterns that introduce tools like this without losing developer trust, see [How to Write Product-Led Content That Engineers Actually Respect](/blog/post-product-led-content).

**OpenFGA** (open-source, originally from Auth0) follows a similar relationship-based model. You define an authorization model, write relationship tuples, and query with check requests.

**Cerbos** takes a policy-as-code approach, where you define authorization policies in YAML and deploy them alongside your application.

In all cases, the integration point stays the same: your \`/api/auth/me\` endpoint queries the policy engine, resolves the user's permissions, and returns the flat array your frontend expects. The React code in this guide works identically regardless of whether permissions come from a database column, a YAML file, or a distributed authorization service.

Before shipping, consider the runtime cost of the RBAC layer itself.

## RBAC Performance: Bundle Size, Re-Renders, and Lookup Speed

**Permission array size.** For most applications, a user has fewer than 50 permissions. Array \`includes()\` and \`some()\` checks at this scale take nanoseconds. If your permission set grows into the hundreds (multi-tenant systems with granular resource-level permissions), convert the array to a \`Set\` in the auth context for O(1) lookups.

**Context re-renders.** The \`useMemo\` wrapper on the context value ensures consumers only re-render when the user object or loading state actually changes. If you split your context into separate providers (one for user data, one for permission utilities), you can further reduce unnecessary renders in large component trees.

**Bundle impact.** The entire RBAC system described here adds roughly 2KB gzipped to your bundle. The permission constants, context, guard component, and utility functions are all lightweight. Avoid pulling in heavy authorization libraries on the client; keep the logic thin and delegate complexity to the server.

## Final Architecture for Fine-Grained RBAC in React

The full architecture has five layers:

1. **Permission constants** (\`permissions.ts\`): typed, centralized, referenced everywhere.
2. **Auth context** (\`AuthContext.tsx\`): fetches the user, exposes memoized permission checkers.
3. **Guard component** (\`Guard.tsx\`): declarative show/hide for any JSX element.
4. **Protected routes** (\`ProtectedRoute.tsx\`): prevents unauthorized page access with proper redirects.
5. **Server enforcement**: every API endpoint validates permissions independently of the client.

The client controls the experience. The server controls the access. Both check the same permission strings, and neither trusts the other.
`;export{e as _,t as a,n as b,s as c,o as d,a as e};