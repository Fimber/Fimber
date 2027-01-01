# Publishing an article

Each article is one Markdown file in `src/data/articles/`.

## 1. Create the file

Name it the way you want the link to look, in lowercase with dashes:

`src/data/articles/scraping-with-playwright.md` → `fimberelemuwa.com/writing/scraping-with-playwright`

Don't rename it after publishing, or the old link breaks.

## 2. Paste this at the top and fill it in

```markdown
---
title: "Scraping JavaScript-heavy sites with Playwright"
summary: "One or two sentences. Shown on the blog card, in Google results and when the link is shared."
date: 2026-12-11
tags: [Web Scraping, Python, Playwright]
---

Your article starts here, written in Markdown.
```

| Field | Needed? | Notes |
|---|---|---|
| `title` | Yes | Keep the quotes if the title contains a colon. |
| `summary` | Yes | About 150 characters works best for Google. |
| `date` | Yes | `YYYY-MM-DD`. The newest post is featured at the top of the blog. |
| `tags` | Yes | They also pick the blog topic: a tag mentioning scraping → Web scraping, AI or LLM → AI, writing or content → Writing, SEO → Technical SEO, anything else → Tutorials. |
| `updated` | No | `YYYY-MM-DD`, when you revise an article. |
| `image` | No | Path to a cover image in `public/`, e.g. `/images/cover.webp`. It appears on the article and replaces the automatic share image. |
| `draft` | No | `draft: true` keeps the file out of the site until you remove the line. |

## 3. Write in Markdown

- `## Heading` and `### Subheading`. Each `##` heading is added to the "In this article" list.
- A `## Key takeaways` (or `## TL;DR`) heading followed by a bullet list becomes the takeaways box at the top.
- Code blocks: three backticks plus the language, e.g. ` ```python `. Readers get a Copy button.
- `> **Note:** text` becomes a highlighted callout; other `>` lines become a quote.
- Tables, numbered and bullet lists, links, **bold**, *italic* and `inline code` all work.
- Images: `![Alt text](/images/your-image.webp)`, with the file saved in `public/images/`.

## 4. Check it, then publish

1. Run `npm run dev` and open `http://localhost:3000/blog/your-file-name`.
2. Run `npm run deploy`. It builds the site (the article page, the blog listing, the sitemap and `llms.txt`) and pushes it to the `hostinger-deploy` branch, which Hostinger publishes to fimberelemuwa.com.
3. Commit the new Markdown file so the source stays in step with the live site.

The build also makes the image LinkedIn and X show when the article is shared (`public/images/share/`), using the title and first tag. It needs Chrome or Edge installed. Commit the new image and `scripts/share-images.json` with the article.

**Illustrated card (optional).** The blog and home pages show `public/images/cards/<file-name>.webp` above the article's title. Add a design for the article in `scripts/generate-cards.ts`, run `npm run cards`, then commit the image. Without one, the article gets a plain text card.

If something in the details block is wrong, the build stops with a message naming the file and the problem.
