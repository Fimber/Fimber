# Fimber Elemuwa — Portfolio

Personal portfolio and technical blog for [fimberelemuwa.com](https://fimberelemuwa.com).

Built with React, Vite, Tailwind CSS, and static prerendering for SEO and LLM-friendly crawling.

## Run locally

**Prerequisites:** Node.js 18+

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `VITE_SITE_URL` (optional)
3. Start dev server: `npm run dev`

## Write an article

Add one Markdown file to `src/data/articles/`. See [PUBLISHING.md](PUBLISHING.md).

## Build

```bash
npm run build
```

Generates `dist/` with prerendered routes (`/`, `/blog`, `/blog/:id`, `/writing`), `sitemap.xml`, `robots.txt`, `llms.txt` and the Apache `.htaccess`.

## Deploy

```bash
npm run deploy
```

Builds the site and pushes `dist/` to the `hostinger-deploy` branch. Hostinger (hPanel → Git) is connected to that branch and publishes it to `public_html`.
