const e=`---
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
`;export{e as default};