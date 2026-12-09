# Payanam starter

A ready-to-publish blog for documenting what you learn, built on Astro and the Payanam theme.

## Use it

1. Click **Use this template** on GitHub and create your repository.
   - For a site at `https://<you>.github.io`, name the repository `<you>.github.io`.
   - For any other name, set `base: '/<repo-name>'` in `astro.config.ts`.
2. In `astro.config.ts`, set `site` to your address.
3. Edit `site.config.ts`: title, author, navigation, hero text.
4. Replace the demo posts in `src/content/posts` and the pages in `src/content/pages`.
5. In your repository: **Settings → Pages → Source: GitHub Actions**. Push to `main`; the site deploys automatically.

## Write locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build with search index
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

Optional fields: `updated`, `series`, `seriesTitle`, `seriesOrder`, `pinned`, `draft`.

## Licences

- Code: MIT (see LICENSE).
- Demo content: CC0. Replace `src/content/LICENSE` with the licence you choose for your own writing.
