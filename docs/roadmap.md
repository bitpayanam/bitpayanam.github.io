# Roadmap

What is still to build, in the order it pays off. Each item is one pull request into `site`, and a feature is switched on only when there is content for it. Generic features go into the theme (`packages/astro-theme-payanam/`), personal ones into `site/`.

## Built (December 2026)

Everything from the earlier "Next" and "Later" lists is in the theme and switched on per feature in `site.config.ts`:
search dialog, privacy page, Kit newsletter, useful links, Mermaid, WaveDrom, KaTeX, MDX components (CAN frame and
UDS exchange in `site/`), learning paths, projects (`/lab/`), garden notes, share images, structured data, page slots
(Uses, Colophon, TIL, Journey, Glossary) and Tamil pages.

On the site today: search dialog, diagrams, maths, components, share images and structured data. The rest waits for
content or accounts; `site.config.ts` and `src/content.config.ts` show each switch, commented out.

## Next

1. **Accounts**: GoatCounter (then `analytics` and `privacy`), Kit (then `newsletter`).
2. **Useful links**: after the stars clean-up, `links` with notes in `src/content/links.yaml`; a weekly workflow on
   `main` re-runs Deploy site to refresh the stars.
3. **Content-driven switches**: the first path, project, note, TIL entry, journey stop, glossary term or Tamil post
   turns its feature on.

## After about three months live

- Publish the theme and starter (`docs/theme-and-template.md`).
- Custom domain, if wanted: follow `docs/custom-domain.md`.
