---
title: 'Hello, journey'
description: 'What this blog is for, and how to write your first post with this theme.'
date: 2026-01-05
tags: [meta]
pinned: true
---

This is a demo post. Replace it with your own writing.

## Writing a post

Add a Markdown file to `src/content/posts/`. The file name becomes the address, so `my-first-post.md` is published at `/posts/my-first-post/`.

Every post starts with a short block of settings:

```yaml title="src/content/posts/my-first-post.md"
---
title: 'My first post'
description: 'One sentence that appears in lists and search results.'
date: 2026-01-05
tags: [notes]
---
```

## Series

Give several posts the same `series` id and a `seriesOrder`. The theme shows a "Stop 2 of 5" badge and previous and next links.

## Drafts

Set `draft: true` to keep a post out of the published site. It still shows when you run `npm run dev`.
