const e=`---
title: "Technical content writer vs technical writer: what 20 job posts and my own work show"
summary: "Of 20 technical content writer job posts, 14 ask for documentation. See how the two roles differ, what each pays, and which one to hire."
date: 2027-01-01
tags: [Technical Writing, Content Writing, Documentation, Developer Tools]
---
![Split image. A technical writer answers “How do I do this?” with a reference entry. A technical content writer answers “Do I need this?” with a blog post.](/images/blog/technical-writer-vs-content-writer.webp)

A technical writer documents a product for the people using it. A technical content writer writes articles and tutorials for people still deciding whether to use it.

Employers mix the two. Of 20 job posts with “technical content writer” in the title, 14 ask for documentation. Nine of those also want blog or marketing content.

I’m a technical content writer. I wrote [nine authorization articles for Permify](https://fimberelemuwa.com/blog/permify-case-study) in 2024, and I [documented ImageMagick](https://hackmamba-3f164318.mintlify.app/) as the capstone for a technical writing programme. The examples below come from both.

## Technical content writer vs technical writer at a glance

|  | Technical writer | Technical content writer |
| --- | --- | --- |
| The reader is asking | How do I do this? | Do I need this, and can I trust it? |
| Writes | API references, setup guides, user manuals, release notes | Blog tutorials, comparison pages, explainers, case studies |
| Works with | Engineers and support | Marketing, with an engineer reviewing drafts |
| Tools | Git, Markdown, a docs platform | Google Docs, a CMS, keyword research tools |
| Judged by | Users finishing the task without a support ticket | Qualified readers and signups |

Both roles write tutorials. Sarah Mischinger, who has done both jobs, says a content writer wants to “[direct readers to do something (like trying out an API)](https://codingwriter.com/technical-writing-vs-technical-content-writing/)”. A docs tutorial helps someone finish a task they’ve chosen.

## What does a technical writer do?

A technical writer documents a product and updates the docs when it changes. That includes setup guides and API references.

I organized the ImageMagick docs by what the reader needs. New users get a quickstart, then a tutorial that builds a full image pipeline. A how-to guide covers single jobs, such as resizing a folder. Experienced users can look up an option on a reference page or an error message under troubleshooting.

The pages are MDX files in GitHub. A script runs the example commands whenever a page changes, so I catch broken ones before readers copy them.

## What does a technical content writer do?

A technical content writer answers buyers’ questions and [shows where the product fits](https://fimberelemuwa.com/blog/post-product-led-content).

My Permify articles show the decisions behind that. Permify is an authorization service, and I aimed five of the nine at authentication or identity searches, because developers who need authorization often start there.

I also [decided where Permify belonged](https://fimberelemuwa.com/blog/permify-case-study#how-the-comparison-pages-stay-credible). It’s in the Permit.io alternatives article because the two compete. I left it out of the Okta one because Permify doesn’t sell identity management.

My first draft on fine-grained authorization said “only authorized medical personnel can access sensitive patient records.” Ege Aytin, Permify’s co-founder, told me that described any access control system. In my rewrite, a doctor can open a patient’s full history only while serving as their attending physician.

Budget for [a reviewer like Ege](https://fimberelemuwa.com/blog/permify-case-study#how-the-review-worked). If a writer gets a method signature wrong, says software engineer Thalia Barrera, “[a developer copies it into their codebase and hits a wall](https://parallelcontent.ai/blog/technical-content-writer)”.

All nine articles are still live two years later, after [FusionAuth acquired Permify](https://permify.co/post/fusionauth-acquires-permify/) in November 2025.

## One feature, written both ways

ImageMagick’s \`-auto-orient\` option turns phone photos upright. Here it is in both formats.

### As documentation

From my [common options reference](https://hackmamba-3f164318.mintlify.app/reference/common-options):

> **Role:** Operator. Reads EXIF orientation, physically rotates pixels to upright, and normalizes orientation metadata so downstream \`-resize\` uses correct width/height.
>
> **Syntax:** \`-auto-orient\` (no arguments).

\`\`\`bash
magick input.jpg -auto-orient -resize '800x800>' -quality 85 output.webp
\`\`\`

### As a blog section

> **Why resized phone photos turn sideways**
>
> Your script resizes a portrait photo and strips its metadata, and the photo appears sideways on your site. Many phones store the pixels in landscape and use an EXIF tag to rotate them. \`-strip\` deletes that tag, so rotate the pixels first:

\`\`\`bash
magick input.jpg -auto-orient -resize '1200x>' -strip -quality 85 upright.jpg
\`\`\`

Keep \`-auto-orient\` before \`-resize\`. On ImageMagick 7.1.2-21, that order turned a 4000x3000 test image into a 1200x1600 photo. Reversing it produced 900x1200, because ImageMagick applied the 1200-pixel limit before rotating.

![Two outputs from the same test image: sideways at 1200x900 without auto-orient, upright at 1200x1600 with it](/images/blog/auto-orient-before-after.webp)

### What changed between them

The reference entry’s title is the option’s name, because its readers know what to look up. The blog title describes the symptom for people who don’t know \`-auto-orient\` exists.

The blog section also explains the EXIF tag. It drops the role and syntax labels because those readers want a working command first.

## What 20 technical content writer jobs ask for

The sample is 20 posts found through Google and job boards, all readable in full on January 1, 2027. It excludes posts whose descriptions had been removed. Several are from India, and some date from 2025 or show no date.

| The post asks for | Posts | Companies |
| --- | --- | --- |
| Documentation and marketing content | 9 | [LogiNext](https://loginext.hire.trakstar.com/jobs/fk02nm6/), [Qliqify](https://relomote.com/jobs/technical-content-writer-199325453), [Deploy](https://jobs.lever.co/hive/b45a6b0a-c0e1-4731-bd30-7cc97bea5f3e), [Brainstorm Force](https://brainstormforce.com/join/technical-content-writer-blogger/), [Binary Global](https://binaryglobal.com/careers/technical-content-writer), [Cloud Counselage](https://freehire.me/jobs/technical-content-writer-assignment-based-cloud-counselage-pvt-ltd-eg7thejd), [The Brand Bee](https://freehire.me/jobs/technical-content-writer-the-brand-bee-d4k62eem), STEMpedia, Kratikal |
| Documentation only | 5 | [Cisco](https://workingincontent.com/jobs/cisco-technical-content-writer-183b04), [Turing](https://himalayas.app/companies/turing/jobs/technical-content-writer), [Eurofins](https://jobs.smartrecruiters.com/Eurofins/744000113993427-technical-content-writer), Bluehost, Career Bloc |
| Marketing content only | 6 | [bunny.net](https://himalayas.app/companies/bunny-net/jobs/senior-technical-content-writer), [Efficient Computer](https://job-boards.greenhouse.io/efficientcomputer/jobs/4473415009), [Mactores](https://dynamitejobs.com/company/mactores/remote-job/technical-content-writer), [AfterQuery](https://jobs.ashbyhq.com/afterquery/6f90701a-f9b5-4599-a288-470fcd200640), [ADDMORE](https://jobgether.com/offer/6b23ba1c29a150d7357906ed-technical-content-writer-and-aeo-specialist-remote-independent-contractor), [Bear Systems](https://www.jobleads.com/us/job/technical-content-writer-b2b-remote--united-states--e747bfdeaefc99f9e513c8dfed6997bdf) |

Fourteen mention search optimization. Five name a programming or scripting language, most often Python.

Some posts have closed, and the four without links have expired.

If you’re applying, match your samples to the deliverables. A blog portfolio won’t answer Cisco’s request for API references. If you’re hiring, name them in the first paragraph, because the title doesn’t tell applicants which job it is.

## Technical content writer vs technical writer salary

US technical writers earned a median of $90,390 in May 2025, according to the [BLS](https://www.bls.gov/ooh/media-and-communication/technical-writers.htm). On [Glassdoor](https://www.glassdoor.com/Salaries/technical-content-writer-salary-SRCH_KO0,24.htm), technical content writers average $80,485 in base pay, with median total pay of $98,000. That sample had 72 salaries in October 2026, so budget from posted ranges.

These three ranges all come from technical content writer posts, and the highest is for documentation. Cisco lists $141,700 to $186,600 for API references and developer guides, and asks for eight years’ experience with a bachelor’s degree. Efficient Computer lists $120,000 to $180,000 for blog posts and benchmark reports from someone fluent in C or C++. Deploy lists $60,000 to $90,000 for blog posts, white papers and product documents, with up to two years’ experience.

## Which title should you use?

Use the one that matches most of your samples. Most of my client work is articles and tutorials, so I call myself a technical content writer. My ImageMagick docs show clients I can write documentation too.

Search for both titles when you look for work. Five of the 20 posts above say “technical content writer” and ask only for documentation.

## Which one should you hire?

| Your problem | Hire | First assignment |
| --- | --- | --- |
| New users get stuck during setup | Technical writer | Rewrite the setup guide and test it with a new user |
| Developers haven’t heard of you | Technical content writer | A tutorial on one problem your product solves, like [this one on RBAC in React](https://fimberelemuwa.com/blog/post-rbac-react) |
| Prospects choose a competitor | Technical content writer | A comparison page that admits where the competitor wins |
| You can afford one person | A writer with samples of both | A paid test: one reference entry and one article on the same feature |

## Which docs tool should your technical writer use?

I used Mintlify for the ImageMagick docs. Like Docusaurus, it stores pages as Markdown or MDX files. If you pick either, ask candidates about their Git experience.

| Tool | Choose it when | Price, billed annually |
| --- | --- | --- |
| [Mintlify](https://www.mintlify.com/pricing) | Your writer works in MDX and Git, and you want hosting handled | Free for 5 editors, then from $150 a month |
| [GitBook](https://www.gitbook.com/pricing) | Writers and engineers edit the same pages | Free for 1 user, then from $125 per site plus $12 per extra user a month |
| [ReadMe](https://readme.com/pricing) | Your docs are mainly an API reference | Free starter plan, then $250 a month |
| [Docusaurus](https://docusaurus.io/docs) | You have React developers and will host it yourself | Free, plus hosting and developer time |

Prices are from each tool’s site on December 31, 2026.

Whichever you choose, [check that your docs load without JavaScript](https://fimberelemuwa.com/blog/how-to-get-cited-by-chatgpt#check-that-your-docs-exist-without-javascript). OpenAI’s crawlers rarely run it, so they can miss text inside a closed tab.

## Work with me

I write technical content for developer tools and SaaS companies. My tutorial work for Decodo ran for a year, and Prerender.io has retained me into 2027. Ninad Pathak, who worked with me on an AI infrastructure project, says I “[actually implement things before writing a word](https://fimberelemuwa.com/)”. For an example, see [my code comparison of four agent memory approaches](https://fimberelemuwa.com/blog/ai-agent-memory-compared-in-code). [Tell me about your product](https://fimberelemuwa.com/#contact).

## FAQ

### What is the difference between a content writer and a technical writer?

A content writer attracts an audience with articles and web copy on any subject. A technical writer documents how to use a product.

### Do technical content writers write user manuals?

Some do. Job posts from Eurofins, STEMpedia and Cloud Counselage list user manuals by name.

### Does a technical content writer need to code?

For some products, yes. Efficient Computer requires C or C++, but 15 of the 20 posts name no language. For developer tools, hire someone who can run the product and spot a broken example. These are [the rules I use for code samples](https://fimberelemuwa.com/blog/post-product-led-content#rules-for-production-quality-code-samples).

### Will AI replace technical writers?

The [BLS](https://www.bls.gov/ooh/media-and-communication/technical-writers.htm) projects 1% growth in US technical writing jobs between 2025 and 2035, with about 3,200 openings a year, mostly to replace people who leave. It also says AI tools may slow hiring because each writer can produce more.

---

*Fimber Elemuwa is a technical content writer for developer tools and SaaS companies, based in Port Harcourt, Nigeria.*
`;export{e as default};