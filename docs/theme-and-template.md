# Theme and template

The site is built on a reusable theme that lives in this repository until it is published.

| Folder | What it is | Licence |
| --- | --- | --- |
| `packages/astro-theme-payanam/` | The theme: layouts, components, routes, styles (see its README) | MIT |
| `starter/` | A neutral template with demo content, for others to copy | MIT, demo content CC0 |
| `scripts/` | Checks: links, page weight, licences, personal content in the template | MIT |

## Checks

```sh
npm run build && npm run build:starter
npm run check      # links, page weight, template cleanliness
npm run licenses   # dependency licence allow-list
```

## Moving the theme and starter out

Suggested layout once they leave this repository (names checked free on npm on 10 Dec 2026: `astro-theme-payanam`, `payanam`, `create-payanam`):

| Repository | Holds | From here |
| --- | --- | --- |
| `bitpayanam/payanam` | The theme package, its docs and checks, and the starter as its demo site (deployed to its own GitHub Pages) | `packages/astro-theme-payanam/`, `starter/`, `scripts/check-starter-clean.mjs`, copies of `check-links`, `check-budget`, `check-licenses`, this document |
| `bitpayanam/payanam-starter` | The template people copy (**Template repository**, starter files at its root) | `starter/` contents, kept in step from `payanam` at each release |
| this repository | The site only | `site/`, `scripts/check-links.mjs`, `check-budget.mjs`, `check-licenses.mjs`, workflows, `AGENTS.md`, `docs/roadmap.md`, `docs/custom-domain.md` |

Steps:

1. Create `payanam` with history: `git filter-repo --path packages/astro-theme-payanam --path starter --path scripts` on a fresh clone, then push.
2. Publish the theme from there as `0.x` (`npm publish --access public`); while it is `0.x`, breaking changes are allowed.
3. Here: `site/package.json` depends on `astro-theme-payanam` at that version (Dependabot then proposes updates, and Checks tests each one); remove `packages/` and `starter/` from the workspaces, the `build:starter` script, the starter steps in `ci.yml` and in `npm run check`, and `check-starter-clean.mjs`.
4. Update `AGENTS.md`: a feature is built in `payanam` (theme, starter demo, docs), released, then switched on here; the "three places" rule becomes two repositories and one release.

Until the theme is published, keeping all three here lets one pull request change the theme, the site and the starter together. Moving first means publishing the theme first (step 2), because the site can only use it from npm.

## Publishing (later)

1. Publish the theme to npm: `npm publish --access public -w packages/astro-theme-payanam`.
2. In `starter/package.json`, change `"astro-theme-payanam": "*"` to the published version.
3. Move `starter/` into its own repository, mark it as a **Template repository**, run `npm install` there to create its lockfile, and give it the theme's documentation as its README.
4. Before publishing: run `npm run licenses -- --notices` to refresh THIRD_PARTY_NOTICES.md, and run a trademark search on the name.

## Pending work (11 Dec 2026)

Before moving out, in order: let the site run about three months and fix only bugs in the theme; freeze option names and shapes for 0.1.0 (`homeRails`, `homeLog`, `mark`, `postRail`, `slashes`, `confidence`, `checkYourself` are the newest); close the known gaps (journey ids from position can collide between own and demo entries in `withDemo()`; Tamil words for the newest labels to be confirmed; home side columns are English only); add a CHANGELOG and split the theme README into "start here" and "all options". Then: the owner creates `bitpayanam/payanam` and `bitpayanam/payanam-starter`, shares both with the Claude GitHub App and sets up an npm account with 2FA, and the steps above follow.
