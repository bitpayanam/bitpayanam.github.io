// SPDX-License-Identifier: MIT
// Data for the side columns of the home page (option `homeRails`). Everything here runs when the site is built.
import { getCollection } from 'astro:content';
import { getAllPosts, getPaths, type PathInfo } from './utils.ts';

const DAY = 86_400_000;
const WEEK = 7 * DAY;

type Block = boolean | { title?: string } | undefined;
/** Whether a block of `homeRails` is switched on. */
export const isOn = (b: Block) => b === true || (typeof b === 'object' && b !== null);
export const titleOf = (b: Block, fallback: string) => (typeof b === 'object' && b?.title) || fallback;

/** Markdown inline text to plain text. */
const plain = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .trim();

export interface NowFocus {
  items: string[];
  updated?: Date;
  demo: boolean;
}

/**
 * The first list on pages/now.md, one short line per item: an item's bold opening ("**Linux internals.** …")
 * when it has one, else the item itself, shortened. Undefined when there is no Now page or it has no list.
 */
export async function nowFocus(max = 4): Promise<NowFocus | undefined> {
  const page = (await getCollection('pages', ({ id, data }) => id === 'now' && (import.meta.env.DEV || !data.draft)))[0];
  if (!page?.body) return undefined;
  const lines = page.body.replace(/```[\s\S]*?```/g, '').split('\n');
  const start = lines.findIndex((l) => /^[-*+]\s+\S/.test(l) || /^\d+[.)]\s+\S/.test(l));
  if (start < 0) return undefined;
  const items: string[] = [];
  for (const line of lines.slice(start)) {
    const m = line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (!m) {
      if (line.trim() === '' || /^\s/.test(line)) continue; // blank lines and continuation lines stay in the list
      break;
    }
    const bold = m[1].match(/^\*\*(.+?)\*\*/) ?? m[1].match(/^__(.+?)__/);
    let text = plain(bold ? bold[1] : m[1]).replace(/[.:;,]$/, '');
    if (text.length > 60) text = text.slice(0, text.lastIndexOf(' ', 58)).replace(/[,.;:]$/, '') + '…';
    if (text) items.push(text);
    if (items.length >= max) break;
  }
  if (!items.length) return undefined;
  const updated = page.data.updated;
  if (updated && !page.data.demo && Date.now() - updated.valueOf() > 45 * DAY) {
    console.warn(`[payanam] pages/now.md was last updated ${Math.floor((Date.now() - updated.valueOf()) / DAY)} days ago.`);
  }
  return { items, updated, demo: !!page.data.demo };
}

/** The path to show: the one named by id, else the first path in progress, else the first planned one. */
export async function currentPath(id?: string): Promise<PathInfo | undefined> {
  const paths = await getPaths();
  if (id) return paths.find((p) => p.entry.id === id);
  return paths.find((p) => p.status === 'in-progress') ?? paths.find((p) => p.status === 'planned');
}

export interface WritingWeek {
  start: Date;
  posts: number;
}

/**
 * The last `weeks` weeks (Monday to Sunday, UTC), oldest first, each with its number of published posts in every
 * language. The last week is the one the site is built in, so the grid moves on only when the site is built.
 */
export async function writingYear(weeks = 52, now = new Date()): Promise<WritingWeek[]> {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  const first = monday - (weeks - 1) * WEEK;
  const out: WritingWeek[] = Array.from({ length: weeks }, (_, i) => ({ start: new Date(first + i * WEEK), posts: 0 }));
  for (const post of await getAllPosts()) {
    const i = Math.floor((post.data.date.valueOf() - first) / WEEK);
    if (i >= 0 && i < weeks) out[i].posts++;
  }
  return out;
}
