# A Bit Payanam

Source of **[bitpayanam.github.io](https://bitpayanam.github.io)**: notes on the road from automotive diagnostics to software-defined vehicles. "Payanam" is Tamil for journey.

## Write

| What | Where |
| --- | --- |
| Posts | `site/src/content/posts/` (see `_README.md` there) |
| Pages (About, Now, Skills, Resume) | `site/src/content/pages/` |
| Name, menu, links | `site/site.config.ts` |
| Colours | `site/src/styles/kolam.css` |

A page with `draft: true` in its frontmatter is not published.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build with search index
```

## Publish

The `site` branch is the live branch. Every push to `site` builds and deploys the site to GitHub Pages. Work on other branches and open a pull request into `site`; the checks run on every pull request.

## Licences

Code: MIT ([LICENSE](LICENSE)). Writing in `site/src/content`: CC BY 4.0.

Independent personal site. Names mentioned belong to their owners.
