import { defineConfig } from 'astro/config';
import payanam from 'astro-theme-payanam';
import siteConfig from './site.config.ts';

export default defineConfig({
  // Your site's address. For a project page use base: '/repo-name' as well.
  site: 'https://example.github.io',
  trailingSlash: 'always',
  integrations: [payanam(siteConfig)],
});
