// SPDX-License-Identifier: MIT
// Data for the home page's side columns (option `homeRails`) and journey log (option `homeLog`). Everything here runs when the site is built.
import { getCollection } from 'astro:content';
import config from 'virtual:payanam/config';
import { getAllPosts, getPosts, getPaths, getProjects, projectsBase, postUrl, href, seriesOf, excerpt, readingMinutes, type PathInfo } from './utils.ts';
import { STAGES } from './garden.ts';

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
export async function nowFocus(max = 4, warnAfter?: number): Promise<NowFocus | undefined> {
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
  if (warnAfter && updated && !page.data.demo && Date.now() - updated.valueOf() > warnAfter * DAY) {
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
  /** Your own posts that week. */
  posts: number;
  /** Demo posts that week (option `demo`); they never count toward milestones. */
  demo: number;
  /** The 10th, 25th, 50th… post was published this week. */
  milestone?: number;
}

/**
 * The last `weeks` weeks (Monday to Sunday, UTC), oldest first, each with its number of published posts in every
 * language. The last week is the one the site is built in, so the grid moves on only when the site is built.
 */
export async function writingYear(weeks = 52, now = new Date(), milestones: number[] = [10, 25, 50, 100, 200, 500]): Promise<WritingWeek[]> {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  const first = monday - (weeks - 1) * WEEK;
  const out: WritingWeek[] = Array.from({ length: weeks }, (_, i) => ({ start: new Date(first + i * WEEK), posts: 0, demo: 0 }));
  const all = (await getAllPosts()).sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
  let own = 0;
  for (const post of all) {
    if (!post.data.demo) own++;
    const i = Math.floor((post.data.date.valueOf() - first) / WEEK);
    if (i < 0 || i >= weeks) continue;
    if (post.data.demo) out[i].demo++;
    else {
      out[i].posts++;
      if (milestones.includes(own)) out[i].milestone = own;
    }
  }
  return out;
}

export type LogKind = 'post' | 'til' | 'note';
export interface LogEntry {
  kind: LogKind;
  date: Date;
  title: string;
  url: string;
  /** "7 min", "Today I learned", "Note tended · Growing" … (the mark already tells a post apart) */
  label: string;
  /** For a post on a path or in a series: "ARM64 Linux Lab · stop 2 of 2", shown under the title. */
  place?: string;
  /** Place in its path or series, so two entries of one day keep their order. */
  order: number;
  text?: string;
  demo: boolean;
}
export interface LogMonth {
  key: string;
  name: string;
  entries: LogEntry[];
}
export interface Log {
  months: LogMonth[];
  /** Demo entries left out of the list and counted on one line instead, by kind (`homeLog.demo: 'folded'`). */
  folded: Record<LogKind, number>;
}

/**
 * The journey log: posts in the site's language, "today I learned" entries and garden notes (planted or tended),
 * newest first, the first `limit` of them grouped by month. TIL and notes come in only when their options are on.
 * With `demo: 'folded'`, demo entries step aside for your own and are only counted.
 */
export async function journeyLog(limit = 8, demo: 'mixed' | 'folded' = 'mixed'): Promise<Log> {
  const posts = await getPosts();
  const paths = await getPaths();
  const entries: LogEntry[] = posts.map((p) => {
    const onPath = paths.map((x) => ({ x, stop: x.stops.find((s) => s.post?.id === p.id) })).find((o) => o.stop);
    const series = seriesOf(p, posts);
    const sIdx = series.findIndex((s) => s.id === p.id);
    const seriesName = p.data.seriesTitle ?? series.find((s) => s.data.seriesTitle)?.data.seriesTitle ?? p.data.series;
    const place = onPath
      ? `${onPath.x.entry.data.title} · stop ${onPath.stop!.n} of ${onPath.x.stops.length}`
      : series.length > 1 && sIdx >= 0
        ? `${seriesName} · stop ${sIdx + 1} of ${series.length}`
        : undefined;
    const order = onPath ? onPath.stop!.n : sIdx + 1;
    const text = p.data.description ?? excerpt(p.body, 160);
    return { kind: 'post', date: p.data.date, title: p.data.title, url: postUrl(p), label: `${readingMinutes(p.body)} min`, place, text, order, demo: !!p.data.demo };
  });
  if (config.til) {
    const tils = await getCollection('til', ({ data }) => import.meta.env.DEV || !data.draft);
    for (const e of tils) entries.push({ kind: 'til', date: e.data.date, title: e.data.title, url: href(`/til/${e.id}/`), label: config.til.title ?? 'Today I learned', order: 0, demo: !!e.data.demo });
  }
  if (config.notes) {
    const notes = await getCollection('notes', ({ data }) => import.meta.env.DEV || !data.draft);
    for (const n of notes) {
      const tended = n.data.tended && n.data.tended > n.data.planted ? n.data.tended : undefined;
      entries.push({
        kind: 'note',
        date: tended ?? n.data.planted,
        title: n.data.title,
        url: href(`/notes/${n.id}/`),
        label: `${tended ? 'Note tended' : 'New note'} · ${STAGES[n.data.stage]}`,
        order: 0,
        demo: !!n.data.demo,
      });
    }
  }
  // Newest first; on one day, posts before notes and TIL, and a later stop before an earlier one.
  entries.sort((a, b) => b.date.valueOf() - a.date.valueOf() || Number(b.kind === 'post') - Number(a.kind === 'post') || b.order - a.order);
  // Folded: your own entries only, the demo ones counted on one line, unless there is nothing of your own yet.
  const own = entries.filter((e) => !e.demo);
  const fold = demo === 'folded' && own.length > 0;
  const shown = fold ? own : entries;
  const months: LogMonth[] = [];
  for (const e of shown.slice(0, limit)) {
    const key = `${e.date.getUTCFullYear()}-${e.date.getUTCMonth()}`;
    let m = months.at(-1);
    if (!m || m.key !== key) {
      m = { key, name: e.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }), entries: [] };
      months.push(m);
    }
    m.entries.push(e);
  }
  const folded: Record<LogKind, number> = { post: 0, note: 0, til: 0 };
  if (fold) for (const e of entries) if (e.demo) folded[e.kind] += 1;
  return { months, folded };
}

export interface Term {
  term: string;
  abbr?: string;
  definition: string;
  url: string;
  demo: boolean;
  /** The newest post that uses the term (`from: 'posts'`). */
  post?: { title: string; url: string };
}

/** How often each term occurs in a Markdown body, as whole words and as written; fenced code and link addresses are left out. */
function termCounts(body: string, terms: string[]): Map<string, number> {
  const text = body.replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, ' ').replace(/\]\([^)]*\)/g, '] ').replace(/<[^>]+>/g, ' ');
  const counts = new Map<string, number>();
  for (const term of terms) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}_-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_-])`, 'gu');
    const n = text.match(re)?.length ?? 0;
    if (n) counts.set(term, n);
  }
  return counts;
}

/**
 * One glossary term per week; your own terms only, once you have any. From 'glossary', the week number since 1970 picks
 * it in the order of glossary.yaml. From 'posts', only terms used in your posts count, each with the newest post that
 * uses it: the newest post's terms come first, its most used one leading, and a new post starts the round again.
 */
export async function termOfTheWeek(from: 'glossary' | 'posts' = 'glossary', now = new Date()): Promise<Term | undefined> {
  if (!config.glossary) return undefined;
  const all = (await getCollection('glossary')).sort((a, b) => a.data.position - b.data.position);
  const own = all.filter((e) => !e.data.demo);
  const pool = own.length ? own : all;
  if (!pool.length) return undefined;
  const term = (e: (typeof pool)[number], post?: { title: string; url: string }): Term =>
    ({ term: e.data.term, abbr: e.data.abbr, definition: e.data.definition, url: href(`/glossary/#${e.id}`), demo: !!e.data.demo, post });
  const week = (d: Date) => Math.floor(d.valueOf() / WEEK);
  if (from === 'posts') {
    const posts = (await getPosts()).filter((p) => own.length === 0 || !p.data.demo);
    const picked = new Map<string, Term>();
    let first: Date | undefined;
    for (const post of posts) {
      const counts = termCounts(post.body ?? '', pool.map((e) => e.data.term));
      const used = pool.filter((e) => counts.has(e.data.term) && !picked.has(e.id)).sort((a, b) => counts.get(b.data.term)! - counts.get(a.data.term)!);
      if (used.length) first ??= post.data.date;
      for (const e of used) picked.set(e.id, term(e, { title: post.data.title, url: postUrl(post) }));
    }
    const list = [...picked.values()];
    if (list.length) return list[Math.max(0, week(now) - week(first!)) % list.length];
  }
  return term(pool[week(now) % pool.length]);
}

export interface Question {
  question: string;
  answer?: { title: string; url: string };
  demo: boolean;
}

/** Open questions first (newest asked first, else in file order), then answered ones; `max` in all. */
export async function questions(max = 4): Promise<Question[]> {
  let list;
  try {
    list = await getCollection('questions');
  } catch {
    return [];
  }
  const posts = await getAllPosts();
  const byId = new Map(posts.map((p) => [p.id, p]));
  // Your own questions only, once you have any; until then the demo ones.
  const mine = list.filter((e) => !e.data.demo);
  const rows = (mine.length ? mine : list).map((e) => {
    const post = e.data.answer ? byId.get(e.data.answer) : undefined;
    if (e.data.answer && !post) console.warn(`[payanam] questions.yaml: no post "${e.data.answer}" for "${e.data.question}".`);
    return { e, post };
  });
  const open = rows.filter((r) => !r.post).sort((a, b) => (b.e.data.asked?.valueOf() ?? 0) - (a.e.data.asked?.valueOf() ?? 0) || a.e.data.position - b.e.data.position);
  const answered = rows.filter((r) => r.post).sort((a, b) => b.post!.data.date.valueOf() - a.post!.data.date.valueOf());
  return [...open, ...answered].slice(0, max).map(({ e, post }) => ({
    question: e.data.question,
    answer: post && { title: post.data.title, url: postUrl(post) },
    demo: !!e.data.demo,
  }));
}

export interface BenchItem {
  title: string;
  url: string;
  status: 'active' | 'paused' | 'idea';
  last?: Date;
  demo: boolean;
}

/** Projects on the bench: active, then paused, then ideas (finished ones stay on the projects page). */
export async function labBench(max = 4): Promise<BenchItem[]> {
  if (!config.projects) return [];
  const posts = new Map((await getAllPosts()).map((p) => [p.id, p]));
  const rank = { active: 0, paused: 1, idea: 2 } as const;
  return (await getProjects())
    .filter((p) => p.data.status !== 'done')
    .sort((a, b) => rank[a.data.status as keyof typeof rank] - rank[b.data.status as keyof typeof rank] || Number(!!a.data.demo) - Number(!!b.data.demo))
    .slice(0, max)
    .map((p) => {
      const dates = p.data.posts.map((id) => posts.get(id)?.data.date).filter((d): d is Date => !!d);
      return {
        title: p.data.title,
        url: href(`${projectsBase()}/${p.id}/`),
        status: p.data.status as BenchItem['status'],
        last: dates.length ? new Date(Math.max(...dates.map((d) => d.valueOf()))) : undefined,
        demo: !!p.data.demo,
      };
    });
}
