# astro-theme-payanam

A light, fast theme for Astro blogs that document a learning journey. "Payanam" is Tamil for journey.

- Posts with series ("Stop 2 of 5"), tags, reading time, table of contents
- Code blocks with titles, line highlights, diffs and a copy button (Expressive Code)
- Full-text search (Pagefind), RSS, sitemap, 404
- Markdown tables in a frame that scrolls sideways only when a table cannot fit (cells wrap first on phones)
- Light and dark mode that follows the system, with a toggle
- About, Now or any other page from a Markdown file
- Optional newsletter form, cookieless analytics and giscus comments
- Optional extras, each off until switched on: search dialog, diagrams and maths drawn at build time,
  MDX components, learning paths, projects, garden notes, share images, structured data, a second language
- No web fonts, native CSS only, about 5–15 KB per page (gzipped)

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

### Optional features

Each is off until its option is set. Features that read a collection also need that collection in
`src/content.config.ts`, with the schema and loader exported from `astro-theme-payanam/content`.

| Option | What it adds | Collection |
| --- | --- | --- |
| `search: { dialog: true }` | Search in a dialog from the header button and Ctrl/Cmd-K; its files load on first open | |
| Post field `updated` | The date line shows one date: "Updated …" when a post has `updated`, else "Published …" (both stay in JSON-LD). Under 480 px (phones) the word "Published" and the Share button's word are left to screen readers, so the date line keeps one row; Share always sits beside the date and reading time, which wrap there first if a language needs more room | |
| Post field `author` | `author: true` shows the site's `author` in the date line ("By …"), linked to `structuredData.authorUrl`, else to /about/ when that page exists; `author: 'Name'` credits a guest (no link). Off for posts without it | |
| Post field `cover` | `cover: { src: ./images/x.jpg, alt, caption? }`: a picture under the title at the text's width, 16:9 (cropped from the centre; a 1600×900 picture is not cropped), resized to WebP in up to four widths and loaded first. Without `image`, it is also the post's share image. Off for posts without it | |
| `share: true` | A Share button on posts, under the title and at the end: the share sheet on phones, a copied link elsewhere | |
| `readingProgress: true` | How far through a post's text the reader is: a thin line at the top of the screen that fills from the text's first line to its last; where the contents list sits beside the post, its rule fills instead. CSS only. `readingProgress: { wide: 'both' }` shows both on wide screens, `'top'` only the line | |
| `browserColors: { light, dark }` | Colours phone browsers give their address bar and tabs (theme-color), usually the page background; they follow the light/dark switch | |
| `touchIcon: true` | A 180 × 180 home-screen and bookmark icon (apple-touch-icon), drawn at build time from `public/favicon.svg` | |
| `seo: { robots, tagMinPosts, shortTitles, alternateNames }` | Search-engine housekeeping: `robots: true` serves /robots.txt naming the sitemap; `tagMinPosts: 2` keeps tag pages with fewer of your own posts out of search engines and the sitemap; `shortTitles: true` leaves the site name out of titles longer than 60 characters; `alternateNames: ['…']` gives search engines other names for the site, used when the title is not chosen as its name in results | |
| `toTop: true` | A round Back to top button at the bottom right, shown once the reader has scrolled about a screen; on narrower screens, where it would float over the text, it hides while scrolling down and returns on scrolling up and in the footer (left out in browsers without scroll-driven animations) | |
| `homeRails` | Side columns on the home page: `now` (the first list on `pages/now.md`; `warnAfter: 45` warns in the build log when that page is older), `path` (a learning path's stops, written and planned; needs `paths`), `lab` (projects being worked on, with the date of their last post; needs `projects`), `year` (the last 52 weeks as a grid of dots, a ring round each week with a post, demo-only weeks dashed, a larger dotted loop round the week of your 10th, 25th, 50th… post), `questions` (open questions from `questions.yaml`, then answered ones linked to their post) and `term` (one glossary term, a new one each week the site is built; needs `glossary`; `term: { from: 'posts' }` takes only terms your posts use, the newest post's most used one first, and links to the post; `side: 'left'` puts it under `now` from 1280 px). From 1280 px they sit beside the posts; on narrower screens the left column follows the intro and the right one follows the posts. Each block shows only when its content exists; the year moves on when the site is built, so a weekly scheduled build keeps it and the term current | `pages`, `paths`, `projects`, `questions` (`questions.yaml`), `glossary` |
| `homeLog` | The home page's stream as a journey log: posts (with their path or series stop), "today I learned" entries and notes planted or tended, newest first, grouped by month ("March 2026 · 3 entries"), each kind with its own mark. `entries` (default 8), `count: { one, other }` for the words after each month, `demo: 'folded'` to put your own entries first and count demo ones on one line. Links lead on to posts, notes and TIL. Without it the home page lists the latest posts | `posts`, `til`, `notes` |
| `mark` | Shape of the marks on the home page and posts: `'circle'` (default) or `'diamond'`, a rounded square on its point | |
| `confidence` | A post's `confidence` in its front matter (`exploring`, `tested`, `settled`) as a label above the title, with a line on hover and for screen readers, in the post's language (English and Tamil built in); `labels` and `notes` change the words | |
| `checkYourself` | A post's `check` list (`- q: … a: …`) as numbered questions at its end, each answer folded until opened, no script, and listed last in the contents; `` `code` `` works in both | |
| `inShort` | A post's `inShort` list (two to four lines) in a small box before its text, for long guides; `` `code` `` works in it; posts without the list show nothing | |
| `postRail` | A post's left margin on wide screens: its path or series with "you are here", then "Read next", level with the contents list on the other side. "Read next" also follows every post as cards (the path's next post, then posts sharing the most tags; `readNext`, default 3; the two newest posts under "Latest" when nothing is related) | `paths` (optional) |
| `slashes` | `/slashes/`: every page in one list by its address, your pages first, then the sections; "All pages" in the footer | `pages` |
| `footer` | A fuller footer: the site's name with one line about it (`about`, default `description`), `columns` of links (default "Read" from the menu and "Follow" from RSS and `social`), a bottom line with the licence, `updated` (the build date), `colophon` and Back to top; `dots` draws a row of dots across the top. Without it, one line of links | |
| `markdown.headingLinks` | A small link icon after each h2–h4 heading of a Markdown or MDX page, shown on hover, so a reader can copy a link to one section; not on touch screens, where the contents list links every section | |
| `markdown.glossaryTerms` | The first mention of each term from `glossary.yaml` in a page links to its glossary entry and shows the definition in a small box on hover or keyboard focus; Escape closes it; screen readers hear it as the link's description. Whole words, exactly as written in the glossary; never in headings, links or code. A 0.4 KB script comes with the first term on a page | `glossary` (`glossary.yaml`) |
| `tocRail: 'centre'` | On wide screens, the contents list beside a post sits at the middle of the window instead of the top, held where its longest state is centred so it does not move while reading (default `'top'`) | |
| `privacy: {}` | `/privacy/`: your words from `pages/privacy.md`, then the services switched on | |
| `newsletter.provider` | "Sent with …" under the form; `/newsletter/thanks/` to redirect to | |
| `links: { githubUser }` | `/links/`: your public GitHub stars plus notes and groups | `links` (`links.yaml`) |
| `markdown.mermaid` | ```` ```mermaid ```` blocks as SVG, light and dark. Needs `mermaid@11`, `playwright-core` and Chrome when building (`CHROME_PATH`) | |
| `markdown.wavedrom` | ```` ```wavedrom ```` timing diagrams as SVG | |
| `markdown.math` | `$…$` and `$$…$$` with KaTeX; the stylesheet loads only where maths appears | |
| `demo` | `{ content: '../starter/src/content' }` lists another folder's posts, paths, projects, notes, TIL, journey, glossary and links next to your own, while you try features out. Wrap each loader in `withDemo()` in `src/content.config.ts`. Demo pages carry a "Demo" label and stay out of search engines, the sitemap and RSS; removing the option takes them all out | |
| `markdown.youtube` | A YouTube address alone on its line (or `<YouTube>` in MDX) shows the video's still, stored with the site (about 15–30 KB, lazy), and a play button; the player loads from youtube-nocookie.com only when pressed. Listed on /privacy/ | |
| `markdown.wikilinks` | `[[note-id]]` and `[[note-id\|label]]` links to notes | |
| `paths: {}` | `/paths/`: learning paths with progress and a trail of stops | `paths` |
| `projects: { slug }` | Projects grouped by status, one page each | `projects` |
| `skills: { source, install, stages }` | `/skills/`: agent skills (folders with a `SKILL.md`, the open Agent Skills format), a card each with a mark drawn from the name, a filter by stage once two or more stages have skills, and a page each: what you give it and get, install commands with a Copy button, a first request to try, a `.zip` of the folder (`zip: false` to leave out), what changed (from git, when `source` is the top of a skills repository's clone; `chore` commits left out; the latest three, or `changes`, with a link to all at `historyUrl`) and posts whose `skills` names it. `metadata` keys read: `version`, `status` (new, stable, experimental, retired), `stage`, `area`, `input`, `output`, `example`, `notice` (trademarks or terms, at the end of the page); lists separated by `;` | `skills` (`skillsLoader(source)`) |
| `notes: {}` | `/notes/`: garden notes with stages, backlinks, a graph and hover previews; `stageIcons` for your own icons | `notes` |
| `til`, `journey`, `glossary` | Short entries, a timeline, a glossary with anchors | `til`, `journey` (`journey.yaml`), `glossary` (`glossary.yaml`) |
| `ogImage` | A 1200×630 share image per page. `pattern: true` adds a dot-grid corner, or pass your own SVG; `patternSize` (80–400, default 200); `layout: 'centre'` keeps the text in the middle 600 px, which survives the square crops chat apps make of link previews; `image: '/share.png'` uses one image of yours for every page instead. A post or page can set its own with `image` in its front matter | |
| `code` | `languageLabel: true` shows the language in each code frame; `wrap: true` or `'phones'` wraps long lines (a block can still set `wrap` or `wrap=false`). Highlighting and the copy button are always on | |
| `structuredData` | JSON-LD: WebSite and Person on the home page, BlogPosting on posts | |
| `locales: { ta: { label: 'தமிழ்' } }` | Posts with `lang: ta` under `/ta/`, a language switch, `translationOf` links | |
| `navMore` | Extra links that live only in the menu | |
| `menuStyle` | How the menu opens: `card` under the menu button (default), `panel` under the header, `sheet` from the bottom | |

MDX components, imported in `.mdx` posts: `HexDump`, `BitField`, `FrameFields`, `Exchange` and `YouTube` from
`astro-theme-payanam/components/<Name>.astro`. They render to plain HTML; wide ones scroll sideways, with a hint, on any screen they don't fit.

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

## Reading comfort

- **Text size**: every breakpoint is in em, so when a reader makes the browser's text larger (browser settings, Safari's aA menu, Chrome's text scaling), the side columns step back until there is room for them, and nothing runs off the page. The layout check covers 125 %, 150 % and 200 % text.
- **Contrast**: when the reader's system asks for more contrast (`prefers-contrast: more`), secondary text and rules take the text colour. No switch is needed.
- Light and dark follow the system, with the switch in the header.

## Licence

MIT. See [LICENSE](LICENSE). Third-party packages keep their own licences; see THIRD_PARTY_NOTICES.md in the repository.

Not affiliated with or endorsed by the Astro project.
