# A Bit Payanam

Source of [bitpayanam.github.io](https://bitpayanam.github.io): notes on the road from automotive diagnostics to software-defined vehicles. "Payanam" is Tamil for journey.

This repository also holds the reusable theme and starter template the site is built on.

## Layout

| Folder | What it is | Licence |
| --- | --- | --- |
| `site/` | The A Bit Payanam site: config, palette, logo, posts and pages | Code MIT, writing CC BY 4.0 |
| `packages/astro-theme-payanam/` | The theme: layouts, components, routes, styles | MIT |
| `starter/` | A neutral template with demo content, for others to copy | MIT, demo content CC0 |
| `scripts/` | Checks for links, page weight, licences, personal content | MIT |
| `.github/workflows/` | Deploy to GitHub Pages; checks on pull requests | MIT |

## Everyday use

```sh
npm install
npm run dev            # site at http://localhost:4321
npm run build          # production build of the site, with search index
npm run build:starter  # make sure the template still builds
npm run check          # links, page weight, template cleanliness (after both builds)
npm run licenses       # dependency licence allow-list
```

Write posts in `site/src/content/posts/` (see `_README.md` there). Pages such as About and Now live in `site/src/content/pages/`.

## First deploy

1. Push this repository to `bitpayanam/bitpayanam.github.io`.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Push to `main`. The **Deploy site** workflow builds `site/` and publishes it.

Pull requests run **Checks**: both builds, broken links, the page-weight budget (100 KB gzipped per page), personal content kept out of the template, and the licence allow-list.

## Adding a domain later

1. Buy the domain and verify it in the organization's Pages settings.
2. Add it under the repository's **Settings → Pages → Custom domain**.
3. Change `site` in `site/astro.config.ts`. GitHub redirects the github.io address to the domain.

## Publishing the template (later)

The theme and starter are kept separate from the start so they can be published once the site has run for a few months:

1. Publish `packages/astro-theme-payanam` to npm (`npm publish --access public -w packages/astro-theme-payanam`).
2. In `starter/package.json`, change `"astro-theme-payanam": "*"` to the published version.
3. Copy `starter/` into its own repository, mark it as a **Template repository**, and run `npm install` there to create its lockfile.

Before publishing: run `npm run licenses -- --notices` to refresh THIRD_PARTY_NOTICES.md, and check that the name "payanam" is free on npm and in trademark databases.

## Licences

Code is MIT (see [LICENSE](LICENSE)). Writing in `site/src/content` is CC BY 4.0. Demo content in `starter/src/content` is CC0. Third-party packages are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Independent personal site. Names mentioned belong to their owners.
