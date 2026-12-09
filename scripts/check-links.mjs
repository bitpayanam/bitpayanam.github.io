// Fails if any built page links to a local path that does not exist in the build.
// Usage: node scripts/check-links.mjs <dist-dir> [base-path]
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'site/dist';
const base = (process.argv[3] ?? '').replace(/\/$/, '');

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
})(dist);

const broken = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"#?]+)/g)) {
    if (!url.startsWith('/') || url.startsWith('//')) continue;
    if (url.startsWith('/pagefind/')) continue; // created after the HTML check in some setups
    let path = base && url.startsWith(base) ? url.slice(base.length) : url;
    path = decodeURIComponent(path);
    const target = join(dist, path);
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    if (!ok) broken.push(`${relative(dist, file)} → ${url}`);
  }
}

if (broken.length) {
  console.error(`Broken local links (${broken.length}):\n` + broken.join('\n'));
  process.exit(1);
}
console.log(`Links OK: ${files.length} pages checked in ${dist}`);
