// Page-weight budget: gzip size of each page's HTML plus the CSS and JS it loads up front.
// Usage: node scripts/check-budget.mjs <dist-dir>
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'site/dist';
const BUDGET = { html: 30_000, css: 20_000, js: 20_000, total: 100_000 }; // bytes, gzipped

const gz = (buf) => gzipSync(buf).length;
const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === 'pagefind') continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.push(p);
  }
})(dist);

let failed = false;
const rows = [];
for (const page of pages) {
  const html = readFileSync(page);
  const text = html.toString();
  let css = 0;
  let js = 0;
  for (const [, href] of text.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) {
    const f = join(dist, href.replace(/^\/[^/]*?(?=\/_astro\/)/, ''));
    if (existsSync(f)) css += gz(readFileSync(f));
  }
  for (const [, src] of text.matchAll(/<script[^>]+src="(\/[^"]+)"/g)) {
    const f = join(dist, src);
    if (existsSync(f)) js += gz(readFileSync(f));
  }
  // Inline scripts count as JavaScript; JSON-LD data blocks do not run and are left out.
  for (const [, body] of text.matchAll(/<script(?![^>]*src=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) js += gz(Buffer.from(body));
  const h = gz(html);
  const total = h + css + js;
  const over = h > BUDGET.html || css > BUDGET.css || js > BUDGET.js || total > BUDGET.total;
  if (over) failed = true;
  rows.push(`${over ? '✗' : '✓'} ${relative(dist, page).padEnd(48)} html ${(h / 1024).toFixed(1)}K  css ${(css / 1024).toFixed(1)}K  js ${(js / 1024).toFixed(1)}K  total ${(total / 1024).toFixed(1)}K`);
}
console.log(rows.join('\n'));
if (failed) {
  console.error(`\nOver budget (gzip): html ${BUDGET.html / 1000}K, css ${BUDGET.css / 1000}K, js ${BUDGET.js / 1000}K, total ${BUDGET.total / 1000}K`);
  process.exit(1);
}
console.log('\nAll pages within budget.');
