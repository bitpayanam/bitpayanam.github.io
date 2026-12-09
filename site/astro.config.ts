import { defineConfig } from 'astro/config';
import payanam from 'astro-theme-payanam';
import siteConfig from './site.config.ts';

export default defineConfig({
  // Change to 'https://bitpayanam.dev' if you add the domain later; GitHub then redirects the github.io address.
  site: 'https://bitpayanam.github.io',
  trailingSlash: 'always',
  integrations: [payanam(siteConfig)],
});
