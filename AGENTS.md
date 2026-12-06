# bsulivn.com — Project Guide

Personal site & digital garden for Bob Sullivan (`https://bsulivn.com`), hosted on **Cloudflare Pages / Workers** from `https://github.com/bsulivn/bsulivn.com`.

## Architecture & Roles

- **Project Lead**: Antigravity (`agy`) — owns scope, architecture, task briefs, code & visual review, build verification, and reporting to the Orchestrator (`~/Developer/Orchestrator`).
- **Implementation**: A **parallel swarm of OpenCode Go `hy` models** (`opencode run -m opencode-go/hy4`, `opencode-go/hy4-preview`, `opencode-go/hy4-flash`, `opencode-go/hy3`) executes primary feature, component, content, and styling implementation slices. Partition slices cleanly (non-overlapping files or git worktrees) before fanning out.

## Stack

- **Framework**: Astro (static-first with selective islands)
- **Content**: Astro Content Collections + MDX (Shiki syntax highlighting, `[[wiki-links]]`, automatic backlinks, RSS, sitemap)
- **Styling**: Tailwind CSS + CSS custom properties for light/dark themes
- **Typography**: Self-hosted **Geist** + **Geist Mono** (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono` or `@fontsource/geist-sans`, `@fontsource/geist-mono`)
- **Search**: Pagefind static client-side search (`⌘K` palette)
- **Hosting**: Cloudflare Pages / Workers (`bsulivn.com`)

## Visual Direction — Working Notebook

Synthesized from `sunilpai.dev`, `lucumr.pocoo.org`, `emilkowal.ski` (`emilkowalski/skills`), and `joelhooks-astro.vercel.app`:

- **Layout**: Calm, timeless 640px reading column; no heavy card clutter; crisp 1px hairlines (`rgba(22,22,22,0.10)` light / `rgba(255,255,255,0.09)` dark).
- **Colors**:
  - Light: `--bg: #fcfcfa`, `--ink: #161616`, `--ink-2: #3d3d3b`, `--ink-3: #6b6b67`, `--ink-4: #9b9b96`, `--link: #1f4fd1`
  - Dark: `--bg: #121315`, `--ink: #e9eaec`, `--ink-2: #c4c6ca`, `--ink-3: #8e9198`, `--ink-4: #646870`, `--link: #8ab4ff`
- **Theme**: `auto · light · dark` equal citizens with an inline pre-paint script in `<head>` to prevent FOUC.
- **Digital Garden Mechanics**:
  - Frontmatter fields: `title`, `description`, `kind` (`note` | `essay`), `stage` (`seedling` | `budding` | `evergreen`), `planted`, `tended`, `tags`, `draft`.
  - Stage glyphs: `◔ seedling`, `◑ budding`, `● evergreen`.
  - `[[wiki-links]]` resolved at build time + automatic bidirectional `referenced by` backlinks.
- **Design-Engineering Craft (`emilkowalski/skills`)**:
  - Restraint first: no gratuitous animations, no neon glows, no generic AI-slop cards.
  - Motion: purposeful only, `< 300ms`, `cubic-bezier(0.23, 1, 0.32, 1)` (`ease-out`), compositor-only (`transform`, `opacity`), no `scale(0)` (use `0.96–0.98`), `@media (prefers-reduced-motion: reduce)`.
  - Interactive overlays (`⌘K` palette) use layered soft hairline shadows rather than harsh solid borders.

## Verification

Before declaring any milestone complete:
1. `npm run build` succeeds cleanly (including Astro type check + Pagefind index generation).
2. Verify RSS (`/rss.xml`), sitemap, wiki-links, backlinks, and `⌘K` search index exist in `dist/`.
3. Visually inspect rendered screenshots (light + dark, desktop + mobile).
4. Never commit `.env` files, API keys, or secrets.
