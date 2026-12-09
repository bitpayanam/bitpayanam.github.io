# astro-theme-payanam

A light, fast theme for Astro blogs that document a learning journey. "Payanam" is Tamil for journey.

- Posts with series ("Stop 2 of 5"), tags, reading time, table of contents
- Code blocks with titles, line highlights, diffs and a copy button (Expressive Code)
- Full-text search (Pagefind), RSS, sitemap, 404
- Light and dark mode that follows the system, with a toggle
- About, Now or any other page from a Markdown file
- Optional newsletter form, cookieless analytics and giscus comments
- No web fonts, native CSS only, about 5–11 KB per page (gzipped)

## Quick start

The easiest way is the starter template: click **Use this template** on the starter repository, then follow its README.

To add the theme to an existing Astro 7 project:

```sh
npm install astro-theme-payanam
npm install -D pagefind
```

```ts
// astro.config.ts
import { defineConfig } from 'astro/config';
import payanam from 'astro-theme-payanam';

export default defineConfig({
  site: 'https://you.github.io',
  trailingSlash: 'always',
  integrations: [
    payanam({
      title: 'My Journey',
      description: 'Notes from learning in public.',
      author: 'Your Name',
      nav: [
        { label: 'Posts', href: '/posts/' },
        { label: 'About', href: '/about/' },
      ],
    }),
  ],
});
```

```ts
// src/content.config.ts
import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
};
```

Set your build script to `astro build && pagefind --site dist` so search works.

## Configuration

All options are typed in [`src/config.ts`](src/config.ts). The main ones:

| Option | What it does |
| --- | --- |
| `title`, `tagline`, `description`, `author` | Site identity |
| `logoSvg` | Your logo as raw SVG (`import logo from './logo.svg?raw'`) |
| `nav`, `social` | Header and footer links |
| `hero`, `currentStop` | Home page text |
| `customCss` | Your CSS files; override the colour tokens here |
| `newsletter`, `analytics`, `comments` | Optional services, off by default |
| `disableRoutes` | Skip a theme page, e.g. `['/']`, to write your own |

### Colours

Override the tokens in a CSS file listed in `customCss`:

```css
@layer tokens {
  :root {
    --bg: light-dark(#ffffff, #111418);
    --accent: light-dark(#1d5bbf, #7fb0ff);
  }
}
```

## Licence

MIT. See [LICENSE](LICENSE). Third-party packages keep their own licences; see THIRD_PARTY_NOTICES.md in the repository.

Not affiliated with or endorsed by the Astro project.
