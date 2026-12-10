// SPDX-License-Identifier: MIT
// YouTube videos that cost nothing until played: a still image stored with the site and a link to the video.
// Pressing play swaps in the player from youtube-nocookie.com; without JavaScript the link opens YouTube.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ID = /^[\w-]{11}$/;
const URL_RE = /https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?[^\s)"'<>]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})[^\s)"'<>]*/g;

/** The video id and start time (seconds) in a YouTube address, or undefined. */
export function parseYouTube(input: string): { id: string; start?: number } | undefined {
  const s = input.trim();
  if (ID.test(s)) return { id: s };
  URL_RE.lastIndex = 0;
  const m = URL_RE.exec(s);
  if (!m || m[0] !== s) return undefined;
  const t = new URL(s).searchParams.get('t') ?? new URL(s).searchParams.get('start');
  const start = t ? (/^\d+$/.test(t) ? Number(t) : [...t.matchAll(/(\d+)([hms])/g)].reduce((n, [, v, u]) => n + Number(v) * { h: 3600, m: 60, s: 1 }[u as 'h' | 'm' | 's'], 0)) : undefined;
  return { id: m[1], start: start || undefined };
}

const cacheDir = () => {
  const d = join(process.cwd(), 'node_modules', '.cache', 'payanam-youtube');
  mkdirSync(d, { recursive: true });
  return d;
};
const fetched = new Map<string, Promise<{ poster?: Buffer; title?: string }>>();

/** The video's still image and title, fetched once when the site is built and kept in a cache. Offline: neither. */
export function videoInfo(id: string): Promise<{ poster?: Buffer; title?: string }> {
  if (!fetched.has(id)) {
    fetched.set(id, (async () => {
      const dir = cacheDir();
      const jpg = join(dir, `${id}.jpg`), meta = join(dir, `${id}.json`);
      let poster = existsSync(jpg) ? readFileSync(jpg) : undefined;
      let title = existsSync(meta) ? (JSON.parse(readFileSync(meta, 'utf8')).title as string | undefined) : undefined;
      if (!poster) {
        try {
          const r = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, { signal: AbortSignal.timeout(10_000) });
          if (r.ok) writeFileSync(jpg, (poster = Buffer.from(await r.arrayBuffer())));
        } catch { /* offline: the video shows without a still */ }
      }
      if (!title) {
        try {
          const u = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
          const r = await fetch(u, { signal: AbortSignal.timeout(10_000) });
          if (r.ok) writeFileSync(meta, JSON.stringify({ title: (title = (await r.json()).title) }));
        } catch { /* offline: a generic title */ }
      }
      return { poster, title };
    })());
  }
  return fetched.get(id)!;
}

/** Every video shown in the content folder: a YouTube address alone on its line, or <YouTube> in MDX. Links in text stay links. */
export function videoIdsIn(dir = join(process.cwd(), 'src', 'content')): string[] {
  const ids = new Set<string>();
  const walk = (d: string) => {
    let names: string[] = [];
    try { names = readdirSync(d); } catch { return; }
    for (const n of names) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.mdx?$/.test(n)) {
        const text = readFileSync(p, 'utf8');
        for (const line of text.split('\n')) {
          const bare = line.trim().replace(/^<(.*)>$/, '$1');
          const v = /^https?:\/\/\S+$/.test(bare) ? parseYouTube(bare) : undefined;
          if (v) ids.add(v.id);
        }
        for (const m of text.matchAll(/<YouTube\b[^>]*?\b(?:id|url)=["']([^"']+)["']/g)) {
          const v = parseYouTube(m[1]);
          if (v) ids.add(v.id);
        }
      }
    }
  };
  walk(dir);
  return [...ids];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The figure for one video. `base` is the site's base path without a trailing slash. */
export async function videoHtml(v: { id: string; start?: number; title?: string }, base: string): Promise<string> {
  const info = await videoInfo(v.id);
  const title = v.title ?? info.title ?? 'YouTube video';
  const watch = `https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`;
  const img = info.poster
    ? `<img src="${base}/_payanam/youtube/${v.id}.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">`
    : `<span class="pay-video-name">${esc(title)}</span>`;
  return (
    `<figure class="pay-video">` +
    `<a class="pay-video-play" href="${watch}" data-yt="${v.id}"${v.start ? ` data-start="${v.start}"` : ''} data-title="${esc(title)}" aria-label="Play: ${esc(title)} (YouTube)">` +
    img +
    `<span class="pay-video-button" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>` +
    `</a>` +
    `<figcaption>${esc(title)} · <a href="${watch}">Watch on YouTube</a></figcaption>` +
    `<script type="module" src="${base}/_payanam/youtube.js"></script>` +
    `</figure>`
  );
}

/** Swaps the still for the player when it is pressed. Served at /_payanam/youtube.js, loaded only by pages with a video. */
export const videoScript = `document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-yt]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  const q = new URLSearchParams({ autoplay: '1', rel: '0' });
  if (a.dataset.start) q.set('start', a.dataset.start);
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.dataset.yt) + '?' + q;
  f.title = a.dataset.title || 'YouTube video';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.className = 'pay-video-frame';
  a.replaceWith(f);
  f.focus();
});
`;
