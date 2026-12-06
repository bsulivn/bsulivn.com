# bsulivn.com

My digital garden.

## Stack

- **Framework** — [Astro](https://astro.build) (static HTML output)
- **Content** — MDX + Zod-validated Astro content collections
- **Styling** — Tailwind CSS v4 with CSS custom properties for light/dark themes
- **Typography** — self-hosted [Geist](https://vercel.com/font) & Geist Mono
  via `@fontsource-variable`
- **Search** — [Pagefind](https://pagefind.app) static client-side search,
  opened with the `⌘K` palette
- **Hosting** — Cloudflare Pages / Workers

## Local development

```bash
npm install      # install dependencies
npm run dev      # start the dev server (astro dev)
npm run check    # type-check the project (astro check)
npm run build    # build, type-check, and index search (astro check && astro build && pagefind)
npm run preview  # preview the production build locally
```

## Authoring content

Posts live in `src/content/posts` as MDX files. Each post's frontmatter is
validated by a Zod schema and supports:

```yaml
title: "My post"
description: "One-line summary used in feeds and search."
stage: "seedling" | "budding" | "evergreen"
planted: 2026-12-06
tended: 2026-12-06
tags: ["agents", "local-ml"]
draft: false
```

- `stage` marks growth (`◔ seedling`, `◑ budding`, `● evergreen`).
- `tended` is the date that matters — the last time the post was revisited.
- Link between posts with `[[wiki-links]]`; they resolve at build time and
  automatic bidirectional backlinks are generated.

## Deployment

The site deploys to Cloudflare Pages / Workers using the configuration in
`wrangler.jsonc`. Push to the configured branch (or run the build) and Cloudflare
serves the static `dist/` output; the `npm run build` script also produces the
Pagefind search index.
