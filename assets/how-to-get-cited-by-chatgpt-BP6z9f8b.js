const e=`---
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
`;export{e as default};