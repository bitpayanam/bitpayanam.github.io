---
title: 'Videos in posts'
description: 'A YouTube video that weighs almost nothing until you press play.'
date: 2026-02-20
tags: [meta, video]
---

This is a demo post. Paste a YouTube address on a line of its own and it becomes a video:

https://www.youtube.com/watch?v=jNQXAC9IVRw

Until you press play, the page shows only a still image stored with this site, so it loads nothing from YouTube. Pressing play swaps in the player from youtube-nocookie.com. Without JavaScript, the still is a link to the video on YouTube.

In an `.mdx` post, the component does the same and takes a title and a start time:

```mdx title="post.mdx"
import YouTube from 'astro-theme-payanam/components/YouTube.astro';

<YouTube id="jNQXAC9IVRw" title="The first video on YouTube" start={5} />
```

Switch it on with `markdown: { youtube: true }` in `site.config.ts`; the privacy page then lists YouTube.
