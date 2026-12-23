# Payanam starter

A ready-to-publish blog for documenting what you learn, built on Astro and the Payanam theme.
Light and dark, fast on phones, no JavaScript unless a page needs it.

## Start in three steps

1. Click **Use this template** on GitHub and create your repository.
   Name it `<you>.github.io` for a site at `https://<you>.github.io`, or any name for `https://<you>.github.io/<name>/`.
2. In the new repository: **Settings → Pages → Source: GitHub Actions**.
3. Edit `site.config.ts` on GitHub (title, author, menu) and commit. The site builds and goes live in about two minutes.

No address to set: the deploy workflow works it out from the repository's name.
For your own domain, add `SITE: https://example.com` under `env:` in `.github/workflows/deploy.yml`.

## Make it yours

| Step | Where |
| --- | --- |
| Name, tagline, author, home text, social links | `site.config.ts` (top of the file) |
| Menu: links in the header, and more in the menu | `nav` and `navMore` in `site.config.ts` |
| Remove the demo posts, notes and projects | `npm run fresh` (asks first; keeps your settings) |
| First post | a new file in `src/content/posts/` (see below) |
| About and Now pages | `src/content/pages/about.md`, `now.md` |
| Logo and colours | `logoSvg` in `site.config.ts`; a CSS file listed in `customCss` (override `--accent` and friends) |
| Share image for links on social sites | `ogImage` (colours, a corner drawing, or one image of your own) |

## Write locally (optional)

```sh
npm install
npm run dev      # http://localhost:4321, updates as you save
npm run build    # the site as it will be published, with its search index
```

## Writing a post

Add `src/content/posts/my-post.md`:

```yaml
---
title: 'My post'
description: 'One sentence for lists and search.'
date: 2026-01-05
tags: [notes]
---
```

Optional fields: `updated` (shown in place of the publish date), `series`, `seriesTitle`, `seriesOrder`, `pinned`, `draft`, `image` (a share image of your own), `author` (`true` for your name in the date line, or a guest's name), `cover` (`src`, `alt`, optional `caption`: a picture under the title), `confidence` (`exploring`, `tested` or `settled`) and `check` (questions to check yourself, each `q` with its answer `a`).
`writing-toolkit.md` shows every kind of Markdown a post can use: headings, quotes, footnotes, checklists, tables, code blocks.
Use `.mdx` instead of `.md` to place components (byte dumps, bit fields, frames) in a post; `bytes-and-bits.mdx` shows how.

## Features

Each one is a line in `site.config.ts`; delete the line to switch it off. Sections with no content yet show a short "nothing here yet".

| Feature | Option | Content |
| --- | --- | --- |
| Search (Ctrl/⌘ K) | `search` | built from every page |
| Share button on posts (share sheet on phones, copy link elsewhere) | `share` | every post |
| Browser bar in the page's colours on phones | `browserColors` | every page |
| Home-screen icon drawn from `public/favicon.svg` | `touchIcon` | every page |
| robots.txt, thin tag pages kept out of search engines, short titles, other names for the site in search results | `seo` | `/robots.txt`, any tag with one post |
| Back to top button once the reader scrolls down | `toTop` | any long page, e.g. `a-long-read.md` |
| Reading progress on posts (a line at the top, or the contents list's rule beside the post) | `readingProgress` | `a-long-read.md` |
| Link icon on each section heading, to copy a link to one section | `markdown.headingLinks` | `a-long-read.md` |
| Home page side columns: what you are doing now, the path you are on, projects on the bench, a year of writing, questions you are chasing, a term of the week taken from your posts | `homeRails` | `pages/now.md` (its first list), `src/content/paths/`, `src/content/projects/`, `questions.yaml`, `glossary.yaml` |
| Home page stream as a journey log: posts, today I learned and notes by month | `homeLog` | your posts, `src/content/til/`, `src/content/notes/` |
| How sure a post is: exploring, tested or settled, above the title | `confidence` | `confidence:` in a post, e.g. `uart-line-by-line.md` |
| Questions to check yourself at the end of a post, answers folded | `checkYourself` | `check:` in a post, e.g. `uart-line-by-line.md` |
| A long post in two to four lines, before its text | `inShort` | `inShort:` in a post, e.g. `uart-line-by-line.md` |
| A post's left margin: its path or series with "you are here", and Read next | `postRail` | `src/content/paths/`, tags |
| Every page in one list at /slashes/, linked from the footer | `slashes` | `src/content/pages/` |
| A fuller footer: one line about the site, columns of links, the build date | `footer` | menu and `social` in `site.config.ts` |
| Glossary terms in posts linked, with their definition on hover | `markdown.glossaryTerms` | `src/content/glossary.yaml` |
| Author name in the date line, per post | `author` in a post's front matter | `a-long-read.md` |
| Cover picture under the title, per post (also its share image) | `cover` in a post's front matter | `a-long-read.md` |
| Contents list beside posts centred in the window (wide screens) | `tocRail` | posts with 3+ headings |
| Code blocks: language name, wrap on phones, copy button | `code` | ```` ```rust ```` fences |
| Diagrams and maths | `markdown` (`mermaid`, `wavedrom`, `math`) | ```` ```mermaid ````, `$x^2$` |
| YouTube videos that load nothing until played | `markdown.youtube` | a YouTube address on its own line |
| Learning paths | `paths` | `src/content/paths/` |
| Projects | `projects` | `src/content/projects/` |
| Agent skills, a card and a page each, with install commands and a .zip | `skills` | `src/content/skills/<name>/SKILL.md` |
| Linked notes with `[[wikilinks]]` | `notes`, `markdown.wikilinks` | `src/content/notes/` |
| Today I learned | `til` | `src/content/til/` |
| Journey timeline, glossary, links | `journey`, `glossary`, `links` | the `.yaml` files in `src/content/` |
| Share images (text centred, so chat apps' square crops keep the title) | `ogImage` | drawn for every page |
| A second language | `locales` | posts with `lang:` in `src/content/posts/<lang>/` |
| Menu style on phones | `menuStyle`: `card`, `panel` or `sheet` | |
| Analytics, newsletter, comments | `analytics`, `newsletter`, `comments` | commented out at the end of the file |

Mermaid diagrams are drawn when the site is built, in Chrome (preinstalled on GitHub's runners).
To build them on your own computer, install Chrome; or set `mermaid: false`.

## Licences

- Code: MIT (see LICENSE).
- Demo content: CC0. Replace `src/content/LICENSE` with the licence you choose for your own writing.
