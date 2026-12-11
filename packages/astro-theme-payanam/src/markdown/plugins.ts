// SPDX-License-Identifier: MIT
// Markdown extras for Astro's Sätteri processor. Everything renders when the site is built; pages get HTML and SVG only.
import Slugger from 'github-slugger';
import { createHash } from 'node:crypto';
import type { PayanamConfig } from '../config.ts';
import { renderMermaid } from './mermaid.ts';
import { renderWavedrom } from './wavedrom.ts';
import katex from 'katex';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { parseYouTube, videoHtml } from '../video.ts';

export interface PluginEnv {
  /** Project root, as a file path. */
  root: string;
  /** The site's base path, without a trailing slash. */
  base: string;
  /** Build failures stop `astro build`; in `astro dev` a broken block shows its error instead. */
  strict: boolean;
  /** The demo content folder (option `demo`), relative to the root. */
  demo?: string;
}

/**
 * HTML for the tree. Markdown takes an html node as is. MDX has no such node, and HTML handed to it as markup is
 * re-read as text (typographic quotes and dashes would break the CSS inside SVGs), so MDX gets the HTML as a string
 * through Astro's <Fragment set:html>, which is written out unchanged.
 */
const htmlNode = (ctx: { sourceFormat?: string } | undefined, value: string) =>
  ctx?.sourceFormat === 'mdx'
    ? { raw: `<Fragment set:html={${JSON.stringify(value)}} />`, mdxExpressions: true }
    : { type: 'html', value };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Natural width of an SVG, so phones can show it at full size in a scrolling frame instead of shrinking the text. */
const widthOf = (svg: string) => {
  const vb = svg.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) /);
  const w = vb?.[1] ?? svg.match(/<svg[^>]*\swidth="([\d.]+)"/)?.[1];
  return w ? ` style="--w:${Math.ceil(Number(w))}px"` : '';
};
const titleOf = (meta?: string | null) => meta?.match(/title=(?:"([^"]*)"|'([^']*)')/)?.slice(1).find(Boolean);

function figure(kind: string, svgs: string, source: string, title?: string): string {
  const label = esc(title ?? `${kind} diagram`);
  const natural = Math.max(0, ...[...svgs.matchAll(/--w:(\d+)px/g)].map((m) => Number(m[1])));
  const wide = natural > 340;
  return (
    `<figure class="diagram diagram-${kind.toLowerCase()}">` +
    (wide ? `<p class="scroll-hint${natural > 720 ? ' always' : ''}" aria-hidden="true">Swipe or scroll sideways to see the whole diagram →</p>` : '') +
    `<div class="diagram-frame"${wide ? ` tabindex="0" role="region" aria-label="${label}, scrolls sideways"` : ''}>${svgs.replaceAll('{label}', label)}</div>` +
    (title ? `<figcaption>${esc(title)}</figcaption>` : '') +
    `<details class="diagram-source" data-pagefind-ignore><summary>Diagram source</summary><pre><code>${esc(source)}</code></pre></details>` +
    `</figure>`
  );
}

function failure(kind: string, source: string, err: unknown): string {
  return `<figure class="diagram diagram-error"><div class="diagram-frame"><p><strong>${kind} could not be drawn:</strong> ${esc(String((err as Error)?.message ?? err))}</p><pre><code>${esc(source)}</code></pre></div></figure>`;
}

function diagramsPlugin(config: PayanamConfig, env: PluginEnv) {
  const md = config.markdown ?? {};
  const mermaidOpts = typeof md.mermaid === 'object' ? md.mermaid : {};
  return () => {
    let waveIndex = 0;
    return {
      name: 'payanam-diagrams',
      async code(node: { lang?: string | null; meta?: string | null; value: string }, ctx: { sourceFormat?: string }) {
        const lang = node.lang?.toLowerCase();
        const title = titleOf(node.meta);
        if (lang === 'mermaid' && md.mermaid) {
          try {
            const id = 'mmd-' + createHash('sha1').update(node.value).digest('hex').slice(0, 10);
            const [light, dark] = await renderMermaid(node.value, id, env.root, mermaidOpts);
            const svgs =
              `<div class="diagram-light" role="img" aria-label="{label}"${widthOf(light)}>${light}</div>` +
              `<div class="diagram-dark" role="img" aria-label="{label}"${widthOf(dark)}>${dark}</div>`;
            return htmlNode(ctx, figure('Mermaid', svgs, node.value, title));
          } catch (err) {
            if (env.strict) throw err;
            console.warn('[payanam] Mermaid:', (err as Error).message);
            return htmlNode(ctx, failure('Mermaid diagram', node.value, err));
          }
        }
        if (lang === 'wavedrom' && md.wavedrom) {
          try {
            const svg = renderWavedrom(node.value, waveIndex++);
            return htmlNode(ctx, figure('WaveDrom', `<div role="img" aria-label="{label}"${widthOf(svg)}>${svg}</div>`, node.value, title));
          } catch (err) {
            if (env.strict) throw new Error(`WaveDrom: ${(err as Error).message}`);
            return htmlNode(ctx, failure('Timing diagram', node.value, err));
          }
        }
        return undefined;
      },
    };
  };
}

function mathPlugin(env: PluginEnv) {
  return () => {
    const mark = (ctx: any) => {
      // Read by the theme's pages to load KaTeX's stylesheet only where maths appears.
      if (ctx.data?.astro?.frontmatter) ctx.data.astro.frontmatter.hasMath = true;
    };
    const render = (tex: string, displayMode: boolean) => {
      try {
        return katex.renderToString(tex, { displayMode, output: 'htmlAndMathml', throwOnError: true, strict: 'ignore' });
      } catch (err) {
        if (env.strict) throw new Error(`KaTeX: ${(err as Error).message}`);
        return `<code class="math-error" title="${esc((err as Error).message)}">${esc(tex)}</code>`;
      }
    };
    return {
      name: 'payanam-math',
      math(node: { value: string }, ctx: any) {
        mark(ctx);
        return htmlNode(ctx, `<div class="math-display">${render(node.value, true)}</div>`);
      },
      inlineMath(node: { value: string }, ctx: any) {
        mark(ctx);
        return htmlNode(ctx, render(node.value, false));
      },
    };
  };
}

/** A YouTube address alone on its line becomes a video that loads nothing from YouTube until it is played. */
function youtubePlugin(env: PluginEnv) {
  type Node = { type: string; value?: string; url?: string; children?: Node[] };
  const textOf = (n: Node): string => n.value ?? (n.children ?? []).map(textOf).join('');
  return () => ({
    name: 'payanam-youtube',
    async paragraph(node: Node, ctx: { sourceFormat?: string }) {
      const kids = (node.children ?? []).filter((c) => !(c.type === 'text' && !c.value?.trim()));
      if (kids.length !== 1) return undefined;
      const only = kids[0];
      const address = only.type === 'link' && textOf(only).trim() === only.url ? only.url! : only.type === 'text' ? only.value!.trim() : undefined;
      const v = address && /^https?:/.test(address) ? parseYouTube(address) : undefined;
      return v ? htmlNode(ctx, await videoHtml(v, env.base)) : undefined;
    },
  });
}

/** Same rule as the content loader's ids: lower case, spaces to dashes, other punctuation dropped. */
export const noteSlug = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\.(md|mdx)$/, '')
    .split('/')
    .map((seg) => seg.replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, ''))
    .join('/');

/** [[target]] or [[target|label]]; the target may be a note id or its title. */
export const WIKILINK = /\[\[([^\[\]|]+?)(?:\|([^\[\]]+?))?\]\]/g;

interface NoteRef { id: string; title: string }
function scanNotes(dir: string): Map<string, NoteRef> {
  const out = new Map<string, NoteRef>();
  const walk = (d: string) => {
    let names: string[] = [];
    try { names = readdirSync(d); } catch { return; }
    for (const n of names) {
      const f = join(d, n);
      if (statSync(f).isDirectory()) { walk(f); continue; }
      if (!/\.(md|mdx)$/.test(n)) continue;
      const id = noteSlug(relative(dir, f).replaceAll('\\', '/'));
      const fm = readFileSync(f, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
      let title = id;
      try { title = String((fm && (parseYaml(fm[1]) as { title?: string })?.title) ?? id); } catch { /* keep the id */ }
      const ref = { id, title };
      out.set(id, ref);
      out.set(noteSlug(title), ref);
    }
  };
  walk(dir);
  return out;
}

function wikilinkPlugin(env: PluginEnv) {
  const dirs = [join(env.root, 'src', 'content', 'notes'), ...(env.demo ? [join(env.root, env.demo, 'notes')] : [])];
  return () => {
    const notes = new Map(dirs.flatMap((d) => [...scanNotes(d)]));
    return {
      name: 'payanam-wikilinks',
      text(node: { value: string }, ctx: { sourceFormat?: string }) {
        if (!node.value.includes('[[')) return undefined;
        WIKILINK.lastIndex = 0;
        if (!WIKILINK.test(node.value)) return undefined;
        WIKILINK.lastIndex = 0;
        // split() with two groups gives [text, target, label, text, target, label, …]
        const parts = node.value.split(WIKILINK);
        let out = '';
        for (let i = 0; i < parts.length; i += 3) {
          out += esc(parts[i] ?? '');
          if (i + 1 >= parts.length) break;
          const target = parts[i + 1];
          const note = notes.get(noteSlug(target));
          const label = esc((parts[i + 2] ?? note?.title ?? target).trim());
          out += note
            ? `<a class="wikilink" href="${env.base}/notes/${note.id}/" data-note="${esc(note.id)}">${label}</a>`
            : `<span class="wikilink-missing" title="Not written yet">${label}</span>`;
        }
        return htmlNode(ctx, out);
      },
    };
  };
}

/**
 * Tables: each one in a frame that scrolls sideways when the table is wider than the column, so a phone shows a
 * shadow at the cut edge instead of clipped text. The frame takes keyboard focus, so it scrolls without a mouse too,
 * and is named after its column headings ("Table 2: Feature, Status, Notes") so screen readers can tell tables apart.
 */
type HNode = { type: string; tagName?: string; value?: string; children?: HNode[] };
const textOf = (n: HNode): string => (n.type === 'text' ? n.value ?? '' : (n.children ?? []).map(textOf).join(''));
const findAll = (n: HNode, tag: string): HNode[] =>
  (n.children ?? []).flatMap((c) => (c.tagName === tag ? [c] : findAll(c, tag)));

/**
 * Section links: a small link icon after each h2–h4 heading, pointing at the heading's own address (#id), shown when
 * the pointer is over the heading. Hidden from screen readers and the Tab order: the contents list already links
 * every section. Ids are made here with the same slugger Astro uses (Astro keeps an id that is already set).
 */
export function headingLinksPlugin() {
  return () => {
    const slugger = new Slugger();
    return {
      name: 'payanam-heading-links',
      element: {
        filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
        visit(node: HNode & { properties?: Record<string, unknown> }, ctx: { textContent: (n: HNode) => string; setProperty: (n: HNode, k: string, v: unknown) => void; appendChild: (n: HNode, c: object) => void }) {
          let id = node.properties?.id;
          if (typeof id !== 'string') {
            id = slugger.slug(ctx.textContent(node));
            ctx.setProperty(node, 'id', id);
          }
          if (!['h2', 'h3', 'h4'].includes(node.tagName ?? '')) return;
          const el = (tagName: string, properties: Record<string, unknown>, children: unknown[] = []) => ({ type: 'element', tagName, properties, children });
          ctx.appendChild(
            node,
            el('a', { className: ['heading-link'], href: `#${id}`, ariaHidden: 'true', tabIndex: -1 }, [
              el('svg', { width: '16', height: '16', viewBox: '0 0 24 24' }, [
                el('path', {
                  d: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.6 6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6',
                  fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round',
                }),
              ]),
            ]),
          );
        },
      },
    };
  };
}

export function tablesPlugin() {
  // A factory: Sätteri calls it once per document, so the numbering restarts on each page.
  return () => {
    let n = 0;
    return {
      name: 'payanam-tables',
      element: {
        filter: ['table'],
        visit(node: HNode, ctx: { wrapNode: (node: HNode, parent: { raw: string }) => void }) {
          n += 1;
          const heads = findAll(node, 'th').map((th) => textOf(th).trim()).filter(Boolean).slice(0, 4);
          const label = esc(`Table ${n}${heads.length ? `: ${heads.join(', ')}` : ''}`);
          ctx.wrapNode(node, { raw: `<div class="table-scroll" tabindex="0" role="region" aria-label="${label}"></div>` });
        },
      },
    };
  };
}

/**
 * Glossary terms: the first mention of each term of src/content/glossary.yaml in a page becomes a link to its entry on
 * /glossary/, carrying the definition for the box shown on hover and focus (CSS) and for screen readers
 * (aria-description). Terms match whole words, case as written; text in headings, links and code is left alone.
 */
function glossaryTermsPlugin(env: PluginEnv) {
  type Term = { term: string; id: string; definition: string };
  let terms: Term[] = [];
  try {
    const list = parseYaml(readFileSync(join(env.root, 'src', 'content', 'glossary.yaml'), 'utf8')) as { term?: string; definition?: string }[];
    terms = (list ?? [])
      .filter((e) => e?.term && e?.definition)
      .map((e) => ({
        term: String(e.term),
        id: String(e.term).toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, ''),
        definition: String(e.definition),
      }))
      // Longer terms first, so "PDU Router" wins over "PDU".
      .sort((a, b) => b.term.length - a.term.length);
  } catch {
    terms = [];
  }
  const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Each term exactly as written: "Ownership" (the Rust rule) is not "ownership" (of a company).
  const byTerm = new Map<string, Term>(terms.map((t) => [t.term, t]));
  const forms = [...byTerm.keys()];
  const pattern = forms.length ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${forms.map(reEsc).join('|')})(?![\\p{L}\\p{N}_-])`, 'gu') : null;
  // Escape closes the box under the pointer or keyboard focus until the pointer leaves or focus moves (WCAG 1.4.13).
  const script = '<script>(()=>{if(window.__terms)return;window.__terms=1;addEventListener("keydown",e=>{if(e.key!=="Escape")return;const a=document.activeElement,t=document.querySelector("a.term:hover")||(a&&a.matches&&a.matches("a.term")?a:null);if(!t)return;t.classList.add("term-hide");const off=()=>{t.classList.remove("term-hide");t.removeEventListener("pointerleave",off);t.removeEventListener("blur",off)};t.addEventListener("pointerleave",off);t.addEventListener("blur",off)});const fit=e=>{const t=e.target.closest&&e.target.closest("a.term");if(!t)return;const r=t.getBoundingClientRect(),c=(t.closest(".prose")||document.body).getBoundingClientRect(),w=Math.min(20*parseFloat(getComputedStyle(document.documentElement).fontSize),.8*innerWidth);t.classList.toggle("term-end",r.left+w>Math.min(c.right,innerWidth)-4)};addEventListener("pointerover",fit);addEventListener("focusin",fit)})()</script>';
  const SKIP = new Set(['heading', 'link', 'linkReference', 'inlineCode', 'code', 'mdxJsxTextElement', 'mdxJsxFlowElement', 'tableCell']);
  return () => {
    const used = new Set<string>();
    return {
      name: 'payanam-glossary-terms',
      text(node: { value: string }, ctx: { sourceFormat?: string; parent: (n: unknown) => { type: string } | undefined }) {
        if (!pattern || used.size === terms.length) return undefined;
        pattern.lastIndex = 0;
        if (!pattern.test(node.value)) return undefined;
        for (let p = ctx.parent(node) as { type: string } | undefined; p; p = ctx.parent(p) as { type: string } | undefined) {
          if (SKIP.has(p.type)) return undefined;
        }
        let changed = false;
        pattern.lastIndex = 0;
        const out = esc(node.value).replace(new RegExp(pattern.source, 'gu'), (m) => {
          const t = byTerm.get(m);
          if (!t || used.has(t.id)) return m;
          used.add(t.id);
          changed = true;
          const first = used.size === 1 ? script : '';
          return `<a class="term" href="${env.base}/glossary/#${esc(t.id)}" data-def="${esc(t.definition)}" aria-description="${esc(t.definition)}">${m}</a>${first}`;
        });
        return changed ? htmlNode(ctx, out) : undefined;
      },
    };
  };
}

/** Sätteri plugins and parser features for the switched-on extras. */
export function markdownExtras(config: PayanamConfig, env: PluginEnv): { plugins: unknown[]; features: Record<string, boolean> } {
  const md = config.markdown ?? {};
  const plugins: unknown[] = [];
  const features: Record<string, boolean> = {};
  if (md.mermaid || md.wavedrom) plugins.push(diagramsPlugin(config, env));
  if (md.wikilinks) plugins.push(wikilinkPlugin(env));
  if (md.glossaryTerms) plugins.push(glossaryTermsPlugin(env));
  if (md.youtube) plugins.push(youtubePlugin(env));
  if (md.math) {
    features.math = true;
    plugins.push(mathPlugin(env));
  }
  return { plugins, features };
}
