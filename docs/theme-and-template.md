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

## Publishing (later)

1. Publish the theme to npm: `npm publish --access public -w packages/astro-theme-payanam`.
2. In `starter/package.json`, change `"astro-theme-payanam": "*"` to the published version.
3. Move `starter/` into its own repository, mark it as a **Template repository**, run `npm install` there to create its lockfile, and give it the theme's documentation as its README.
4. Before publishing: run `npm run licenses -- --notices` to refresh THIRD_PARTY_NOTICES.md, and run a trademark search on the name.
