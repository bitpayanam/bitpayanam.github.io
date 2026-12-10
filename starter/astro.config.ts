import { defineConfig } from 'astro/config';
import payanam from 'astro-theme-payanam';
import siteConfig from './site.config.ts';

// The site's address. On GitHub Actions it comes from the repository's name, so a copy of this
// template deploys to GitHub Pages without changes: <you>.github.io, or <you>.github.io/<repo>/.
// For your own domain, set the SITE variable in the workflow (and BASE if it has a path),
// or write the address here instead.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const userSite = owner ? `${owner.toLowerCase()}.github.io` : undefined;
const site = process.env.SITE ?? (userSite ? `https://${userSite}` : 'http://localhost:4321');
const base = process.env.BASE ?? (owner && !process.env.SITE && repo.toLowerCase() !== userSite ? `/${repo}` : undefined);

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [payanam(siteConfig)],
});
