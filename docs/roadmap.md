# Roadmap

What is still to build, in the order it pays off. Each item is one pull request into `site`, and a feature is switched on only when there is content for it. Generic features go into the theme (`packages/astro-theme-payanam/`), personal ones into `site/`.

## Next

1. **Redirects from the old blogs**: turn `rakurame96.github.io` into redirect pages (meta refresh + canonical link) for `/`, `/posts/why-rust/`, `/posts/autosar-resources/`, `/posts/cybersecurity-resources/`, and `/posts/jekyll-site-setup/` (to the home page). codepilgrimage.github.io cannot be redirected once that account is deleted.
2. **Analytics**: GoatCounter, switched on with `analytics.goatcounter` in `site.config.ts`, plus a `/privacy` page.
3. **Newsletter**: Kit (free plan) form, switched on with `newsletter` in `site.config.ts`.
4. **Useful links**: weekly Action that reads GitHub stars and renders `/links`, with owner notes from a YAML file.

## Later: content features

| Feature | Notes |
| --- | --- |
| Diagrams (Mermaid) | Rendered to SVG at build time, so readers download no JavaScript |
| Maths (KaTeX) | For CAN bit timing and similar |
| Automotive components | CAN frame table, hex dump, UDS request/response, register bit-fields (MDX) |
| Timing diagrams (WaveDrom) | Rendered to SVG at build time |
| Learning paths page | Series grouped as paths with progress |
| Lab / projects page | Project cards with status, hardware, repo |
| Garden notes | Notes collection with wikilinks, backlinks and growth stages |
| Hover previews, graph view | Only on garden pages, loaded on demand |
| Ctrl/Cmd-K search box | Pagefind in a dialog; /search stays as fallback |
| Social-share images | Generated at build time per post |
| Structured data | JSON-LD for posts and the author |
| Uses, TIL, Colophon, Journey, Glossary pages | Pages collection; empty until written |
| Tamil language version | Astro i18n routing; check Pagefind's Tamil search first |

## After about three months live

- Publish the theme and starter (`docs/theme-and-template.md`).
- Custom domain, if wanted (`site` in `site/astro.config.ts`).
