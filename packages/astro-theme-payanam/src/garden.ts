// SPDX-License-Identifier: MIT
// Garden notes: links between notes and posts, backlinks with context, and a graph laid out when the site is built.
import { getCollection, type CollectionEntry } from 'astro:content';
import config from 'virtual:payanam/config';
import { getAllPosts, excerpt, postUrl, href, type Post } from './utils.ts';
import { noteSlug, WIKILINK } from './markdown/plugins.ts';

export type Note = CollectionEntry<'notes'>;
export const STAGES = { seed: 'Seed', growing: 'Growing', settled: 'Settled' } as const;
export type Stage = keyof typeof STAGES;

export async function getNotes(): Promise<Note[]> {
  if (!config.notes) return [];
  return (await getCollection('notes', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => +(b.data.tended ?? b.data.planted) - +(a.data.tended ?? a.data.planted),
  );
}

export interface Backlink { kind: 'note' | 'post'; id: string; url: string; title: string; context: string }

/** Note ids a body links to, in order, without repeats. */
export function linksIn(body: string | undefined, notes: Map<string, Note>): string[] {
  const out: string[] = [];
  for (const m of (body ?? '').matchAll(WIKILINK)) {
    const slug = noteSlug(m[1]);
    const id = notes.has(slug) ? slug : [...notes.values()].find((n) => noteSlug(n.data.title) === slug)?.id;
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

/** The sentence around a link, as plain text, for the backlink list. */
function contextOf(body: string, id: string, title: string): string {
  for (const line of body.split(/\n+/)) {
    for (const m of line.matchAll(WIKILINK)) {
      const slug = noteSlug(m[1]);
      if (slug === id || slug === noteSlug(title)) {
        const plain = line.replace(WIKILINK, (_, t: string, l?: string) => l ?? t);
        return excerpt(plain, 160);
      }
    }
  }
  return '';
}

export interface Garden {
  notes: Note[];
  byId: Map<string, Note>;
  outgoing: Map<string, string[]>;
  backlinks: Map<string, Backlink[]>;
}

let cached: Promise<Garden> | undefined;
export function getGarden(): Promise<Garden> {
  cached ??= (async () => {
    const notes = await getNotes();
    const byId = new Map(notes.map((n) => [n.id, n]));
    const posts: Post[] = await getAllPosts();
    const outgoing = new Map<string, string[]>();
    const backlinks = new Map<string, Backlink[]>(notes.map((n) => [n.id, []]));
    const add = (kind: 'note' | 'post', id: string, url: string, title: string, body: string | undefined) => {
      const targets = linksIn(body, byId);
      if (kind === 'note') outgoing.set(id, targets.filter((t) => t !== id));
      for (const t of targets) {
        if (t === id && kind === 'note') continue;
        backlinks.get(t)?.push({ kind, id, url, title, context: contextOf(body ?? '', t, byId.get(t)!.data.title) });
      }
    };
    for (const n of notes) add('note', n.id, href(`/notes/${n.id}/`), n.data.title, n.body);
    for (const p of posts) add('post', p.id, postUrl(p), p.data.title, p.body);
    return { notes, byId, outgoing, backlinks };
  })();
  return cached;
}

export interface GraphNode { id: string; title: string; stage: Stage; x: number; y: number; r: number }
export interface Graph { nodes: GraphNode[]; edges: [GraphNode, GraphNode][]; width: number; height: number }

/** A force-directed layout computed once at build time, so the page needs no script. Deterministic for the same notes. */
export function layoutGraph(g: Garden, width = 640, height = 380): Graph {
  const ids = g.notes.map((n) => n.id).sort();
  const index = new Map(ids.map((id, i) => [id, i]));
  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [from, tos] of g.outgoing) {
    for (const to of tos) {
      const a = index.get(from)!, b = index.get(to);
      if (b === undefined) continue;
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([a, b]); }
    }
  }
  const n = ids.length;
  const degree = new Array(n).fill(0);
  for (const [a, b] of edges) { degree[a]++; degree[b]++; }
  const pos = ids.map((_, i) => {
    const t = (2 * Math.PI * i) / Math.max(1, n);
    return { x: Math.cos(t) * 0.5, y: Math.sin(t) * 0.5 };
  });
  const k = Math.sqrt(1 / Math.max(1, n));
  let temp = 0.1;
  for (let step = 0; step < 300; step++) {
    const disp = pos.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y;
        const d = Math.max(0.01, Math.hypot(dx, dy));
        const f = (k * k) / d;
        disp[i].x += (dx / d) * f; disp[i].y += (dy / d) * f;
        disp[j].x -= (dx / d) * f; disp[j].y -= (dy / d) * f;
      }
    }
    for (const [a, b] of edges) {
      const dx = pos[a].x - pos[b].x, dy = pos[a].y - pos[b].y;
      const d = Math.max(0.01, Math.hypot(dx, dy));
      const f = (d * d) / k;
      disp[a].x -= (dx / d) * f; disp[a].y -= (dy / d) * f;
      disp[b].x += (dx / d) * f; disp[b].y += (dy / d) * f;
    }
    for (let i = 0; i < n; i++) {
      disp[i].x -= pos[i].x * 0.6 * k; disp[i].y -= pos[i].y * 0.6 * k; // gentle pull to the centre
      const d = Math.max(0.0001, Math.hypot(disp[i].x, disp[i].y));
      pos[i].x += (disp[i].x / d) * Math.min(d, temp);
      pos[i].y += (disp[i].y / d) * Math.min(d, temp);
    }
    temp *= 0.985;
  }
  const xs = pos.map((p) => p.x), ys = pos.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const padX = 90, padY = 36;
  // Keep the layout's own shape: one scale for both axes, and a picture only as tall as the layout needs (at least 160),
  // so a chain of notes does not leave a large empty box around it.
  const spanX = Math.max(0.001, maxX - minX), spanY = Math.max(0.001, maxY - minY);
  const s = Math.min((width - 2 * padX) / spanX, (height - 2 * padY) / spanY);
  height = n === 1 ? 160 : Math.max(160, Math.round(spanY * s + 2 * padY));
  const sx = s, sy = s;
  const offX = (width - 2 * padX - spanX * s) / 2;
  const nodes: GraphNode[] = ids.map((id, i) => {
    const note = g.byId.get(id)!;
    return {
      id,
      title: note.data.title,
      stage: note.data.stage,
      x: n === 1 ? width / 2 : padX + offX + (pos[i].x - minX) * sx,
      y: n === 1 ? height / 2 : padY + (pos[i].y - minY) * sy,
      r: 5 + Math.min(5, degree[i] * 1.2),
    };
  });
  return { nodes, edges: edges.map(([a, b]) => [nodes[a], nodes[b]]), width, height };
}
