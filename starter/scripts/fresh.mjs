// Removes the demo content so you start from a clean site. Your settings in site.config.ts are not touched.
// Usage: npm run fresh            (asks first)   ·   npm run fresh -- --yes
import { readdirSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';

const content = join(import.meta.dirname, '..', 'src', 'content');
const folders = ['posts', 'notes', 'paths', 'projects', 'til', 'skills'];
const lists = ['journey.yaml', 'glossary.yaml', 'links.yaml'];
const pages = { about: 'About', now: 'Now', uses: 'Uses', colophon: 'Colophon' };

if (!process.argv.includes('--yes')) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`This deletes the demo posts, notes, paths, projects, TIL entries and skills, empties ${lists.join(', ')}\nand leaves the pages with their titles only. Continue? (y/N) `);
  rl.close();
  if (!/^y(es)?$/i.test(answer.trim())) process.exit(0);
}

for (const f of folders) {
  const dir = join(content, f);
  if (existsSync(dir)) for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
  else continue;
  writeFileSync(join(dir, '.gitkeep'), '');
}
for (const l of lists) if (existsSync(join(content, l))) writeFileSync(join(content, l), '[]\n');
for (const [id, title] of Object.entries(pages)) {
  const file = join(content, 'pages', `${id}.md`);
  if (existsSync(file)) writeFileSync(file, `---\ntitle: '${title}'\n---\n`);
}
const left = folders.filter((f) => existsSync(join(content, f)) && statSync(join(content, f)).isDirectory());
console.log(`Done. Empty now: ${left.map((f) => `src/content/${f}/`).join(', ')}.
Next: write your first post in src/content/posts/, fill in pages/about.md, and remove menu links you don't need from site.config.ts.`);
