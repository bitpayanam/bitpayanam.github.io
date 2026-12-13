// Fetches (or updates) a skills repository into a folder, so the site can build its skills pages from it.
// Usage: node scripts/fetch-skills.mjs <repository URL> <folder>
// Offline, an existing copy is kept and a missing one only warns; on CI (CI=true) a missing copy fails the build,
// so a deploy never drops the skills pages by accident.
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const [repo, dir] = process.argv.slice(2);
if (!repo || !dir) {
  console.error('usage: node scripts/fetch-skills.mjs <repository URL> <folder>');
  process.exit(2);
}
const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'ignore', 'pipe'] });
try {
  if (existsSync(`${dir}/.git`)) {
    git('-C', dir, 'pull', '--ff-only', '--quiet');
    console.log(`skills: updated ${dir}`);
  } else {
    git('clone', '--quiet', repo, dir);
    console.log(`skills: cloned ${repo} into ${dir}`);
  }
} catch (e) {
  const why = String(e.stderr ?? e.message).trim().split('\n').pop();
  if (existsSync(`${dir}/.git`)) console.warn(`skills: could not update ${dir} (${why}); building with the copy there`);
  else if (process.env.CI) {
    console.error(`skills: could not clone ${repo} (${why})`);
    process.exit(1);
  } else console.warn(`skills: could not clone ${repo} (${why}); the skills pages will be empty`);
}
