// SPDX-License-Identifier: MIT
// Markdown extras for Astro's Sätteri processor. Everything renders when the site is built; pages get HTML and SVG only.
import { createHash } from 'node:crypto';
import type { PayanamConfig } from '../config.ts';
import { renderMermaid } from './mermaid.ts';
import { renderWavedrom } from './wavedrom.ts';
import katex from 'katex';

export interface PluginEnv {
  /** Project root, as a file path. */
  root: string;
  /** The site's base path, without a trailing slash. */
  base: string;
  /** Build failures stop `astro build`; in `astro dev` a broken block shows its error instead. */
  strict: boolean;
}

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
  return (
    `<figure class="diagram diagram-${kind.toLowerCase()}">` +
    `<div class="diagram-frame">${svgs.replaceAll('{label}', label)}</div>` +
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
      async code(node: { lang?: string | null; meta?: string | null; value: string }) {
        const lang = node.lang?.toLowerCase();
        const title = titleOf(node.meta);
        if (lang === 'mermaid' && md.mermaid) {
          try {
            const id = 'mmd-' + createHash('sha1').update(node.value).digest('hex').slice(0, 10);
            const [light, dark] = await renderMermaid(node.value, id, env.root, mermaidOpts);
            const svgs =
              `<div class="diagram-light" role="img" aria-label="{label}"${widthOf(light)}>${light}</div>` +
              `<div class="diagram-dark" role="img" aria-label="{label}"${widthOf(dark)}>${dark}</div>`;
            return { type: 'html', value: figure('Mermaid', svgs, node.value, title) };
          } catch (err) {
            if (env.strict) throw err;
            console.warn('[payanam] Mermaid:', (err as Error).message);
            return { type: 'html', value: failure('Mermaid diagram', node.value, err) };
          }
        }
        if (lang === 'wavedrom' && md.wavedrom) {
          try {
            const svg = renderWavedrom(node.value, waveIndex++);
            return { type: 'html', value: figure('WaveDrom', `<div role="img" aria-label="{label}"${widthOf(svg)}>${svg}</div>`, node.value, title) };
          } catch (err) {
            if (env.strict) throw new Error(`WaveDrom: ${(err as Error).message}`);
            return { type: 'html', value: failure('Timing diagram', node.value, err) };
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
        return { type: 'html', value: `<div class="math-display">${render(node.value, true)}</div>` };
      },
      inlineMath(node: { value: string }, ctx: any) {
        mark(ctx);
        return { type: 'html', value: render(node.value, false) };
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
  if (md.math) {
    features.math = true;
    plugins.push(mathPlugin(env));
  }
  return { plugins, features };
}
