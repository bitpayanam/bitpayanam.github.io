// SPDX-License-Identifier: MIT
import type { AstroIntegration } from 'astro';
import expressiveCode from 'astro-expressive-code';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import type { PayanamConfig } from './src/config.ts';
import { markdownExtras, tablesPlugin, headingLinksPlugin } from './src/markdown/plugins.ts';
import { closeMermaid } from './src/markdown/mermaid.ts';
import { pluginLanguageLabel } from './src/code.ts';

export type { PayanamConfig } from './src/config.ts';

const ROUTES: Record<string, string> = {
  '/': 'index.astro',
  '/posts': 'posts/index.astro',
  '/posts/[...slug]': 'posts/[...slug].astro',
  '/tags': 'tags/index.astro',
  '/tags/[tag]': 'tags/[tag].astro',
  '/[slug]': '[slug].astro',
  '/search': 'search.astro',
  '/404': '404.astro',
  '/rss.xml': 'rss.xml.ts',
};

/** Routes that exist only when their feature is switched on. */
function featureRoutes(config: PayanamConfig): Record<string, string> {
  const r: Record<string, string> = {};
  if (config.privacy) r['/privacy'] = 'privacy.astro';
  if (config.seo?.robots) r['/robots.txt'] = 'robots.txt.ts';
  if (config.newsletter) r['/newsletter/thanks'] = 'newsletter/thanks.astro';
  if (config.links) r['/links'] = 'links.astro';
  if (config.projects) {
    const slug = config.projects.slug ?? 'projects';
    r[`/${slug}`] = 'projects/index.astro';
    r[`/${slug}/[id]`] = 'projects/[id].astro';
  }
  if (config.skills) {
    const slug = config.skills.slug ?? 'skills';
    r[`/${slug}`] = 'skills/index.astro';
    r[`/${slug}/[name]`] = 'skills/[name].astro';
    if (config.skills.zip !== false) r[`/${slug}/[name].zip`] = 'skills/zip.ts';
  }
  if (config.til) {
    r['/til'] = 'til/index.astro';
    r['/til/[...id]'] = 'til/[...id].astro';
  }
  if (config.journey) r['/journey'] = 'journey.astro';
  if (config.glossary) r['/glossary'] = 'glossary.astro';
  if (config.slashes) r['/slashes'] = 'slashes.astro';
  for (const code of Object.keys(config.locales ?? {})) {
    r[`/${code}`] = 'i18n/home.astro';
    r[`/${code}/posts`] = 'i18n/posts.astro';
    r[`/${code}/posts/[...slug]`] = 'i18n/post.astro';
  }
  if (config.ogImage) r['/og/[...slug].png'] = 'og/[...slug].png.ts';
  if (config.notes) {
    r['/notes'] = 'notes/index.astro';
    r['/notes/[...id]'] = 'notes/[...id].astro';
  }
  if (config.paths) {
    r['/paths'] = 'paths/index.astro';
    r['/paths/[id]'] = 'paths/[id].astro';
  }
  if (config.markdown?.youtube) {
    r['/_payanam/youtube.js'] = 'youtube/script.ts';
    r['/_payanam/youtube/[id].jpg'] = 'youtube/poster.ts';
  }
  if (config.markdown?.math) {
    r['/_payanam/katex/katex.css'] = 'katex/katex.css.ts';
    r['/_payanam/katex/fonts/[file]'] = 'katex/font.ts';
  }
  return r;
}

const VIRTUAL_ID = 'virtual:payanam/config';
const CSS_ID = 'virtual:payanam/user-css';

export default function payanam(config: PayanamConfig): AstroIntegration {
  return {
    name: 'astro-theme-payanam',
    hooks: {
      'astro:config:setup': ({ config: astroConfig, injectRoute, updateConfig, logger, command }) => {
        const disabled = new Set(config.disableRoutes ?? []);
        for (const [pattern, file] of Object.entries({ ...ROUTES, ...featureRoutes(config) })) {
          if (disabled.has(pattern)) continue;
          injectRoute({
            pattern,
            entrypoint: fileURLToPath(new URL(`./src/routes/${file}`, import.meta.url)),
          });
        }

        const root = fileURLToPath(astroConfig.root);

        // Markdown extras run inside Astro's Sätteri processor (the default since Astro 7).
        const extras = markdownExtras(config, { root, base: astroConfig.base.replace(/\/$/, ''), strict: command === 'build', demo: config.demo?.content });
        const processor = astroConfig.markdown?.processor as
          | { name?: string; options?: { mdastPlugins: unknown[]; hastPlugins?: unknown[]; features: Record<string, boolean> } }
          | undefined;
        // Tables scroll inside their own frame (always on; it changes no content).
        if (processor?.name === 'satteri' && processor.options) {
          processor.options.hastPlugins = [...(processor.options.hastPlugins ?? []), tablesPlugin(), ...(config.markdown?.headingLinks ? [headingLinksPlugin()] : [])];
        }
        if (extras.plugins.length || Object.keys(extras.features).length) {
          if (processor?.name === 'satteri' && processor.options) {
            processor.options.mdastPlugins.push(...extras.plugins);
            Object.assign(processor.options.features, extras.features);
          } else {
            logger.warn('Diagrams, maths and wikilinks need the Sätteri Markdown processor (Astro’s default); they are off.');
          }
        }
        const cssImports = (config.customCss ?? [])
          .map((css) => `import ${JSON.stringify(resolve(root, css))};`)
          .join('\n');

        // The built page for a sitemap address ('' when it cannot be read).
        const builtPage = (page: string) => {
          const base = astroConfig.base.replace(/\/$/, '');
          const path = decodeURIComponent(new URL(page).pathname).slice(base.length);
          try {
            return readFileSync(join(fileURLToPath(astroConfig.outDir), path, path.endsWith('/') ? 'index.html' : ''), 'utf8');
          } catch {
            return '';
          }
        };
        updateConfig({
          integrations: [
            expressiveCode({
              themes: ['github-light', 'github-dark'],
              useDarkModeMediaQuery: true,
              plugins: config.code?.languageLabel ? [pluginLanguageLabel()] : [],
              ...(config.code?.wrap ? { defaultProps: { wrap: true, preserveIndent: true } } : {}),
              themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
              styleOverrides: {
                borderRadius: '12px',
                codeFontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                codeFontSize: '0.875rem',
                uiFontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
              },
            }),
            // After Expressive Code, so code blocks in MDX get its frames too.
            mdx(),
            // Pages that ask search engines to stay away (demo pages, search, 404) stay out of the sitemap too.
            // Each page's <lastmod> is the date the page itself states (its structured data: updated, else published),
            // so search engines can trust it; pages without one (lists, About) carry none rather than the build time.
            sitemap({
              filter: (page) => !/<meta name="robots" content="noindex"/.test(builtPage(page)),
              serialize: (item) => {
                const html = builtPage(item.url);
                const date = html.match(/"dateModified":"([^"]+)"/)?.[1] ?? html.match(/"datePublished":"([^"]+)"/)?.[1];
                return date ? { ...item, lastmod: date } : item;
              },
            }),
          ],
          vite: {
            plugins: [
              {
                name: 'payanam-config',
                resolveId(id: string) {
                  if (id === VIRTUAL_ID || id === CSS_ID) return '\0' + id;
                },
                load(id: string) {
                  if (id === '\0' + VIRTUAL_ID) return `export default ${JSON.stringify(config)};`;
                  if (id === '\0' + CSS_ID) return cssImports || 'export {};';
                },
              },
            ],
          },
        });

        if (!astroConfig.site) {
          logger.warn('Set `site` in astro.config so RSS, sitemap and canonical URLs are absolute.');
        }
      },
      'astro:build:done': async ({ dir, logger }) => {
        await closeMermaid();
        // Home-screen icon (option touchIcon): the favicon centred on the light browser colour, 180 × 180.
        if (config.touchIcon) {
          try {
            const svg = readFileSync(new URL('favicon.svg', dir), 'utf8');
            const m = svg.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/);
            if (!m) throw new Error('favicon.svg has no viewBox');
            const bg = config.browserColors?.light ?? '#ffffff';
            const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="${bg}"/><svg x="22" y="22" width="136" height="136" viewBox="${m[1]}">${m[2]}</svg></svg>`;
            writeFileSync(new URL('apple-touch-icon.png', dir), new Resvg(icon).render().asPng());
          } catch (e) {
            logger.warn(`touchIcon: no apple-touch-icon.png (${(e as Error).message})`);
          }
        }
      },
    },
  };
}
