# AGENTS.md

Personal site of Rakuram E ("A Bit Payanam", https://bitpayanam.github.io), plus the reusable **Payanam** theme and starter that will later be published as separate packages.

## The owner writes the words

Everything under `site/src/content/` is the owner's writing. Touch it only when asked, and then only for grammar and formatting. Sections stay empty until the owner fills them: new pages and features arrive with titles and structure, never with drafted text, bios or sample posts. The design mockups are a source of ideas, not a spec to copy content from.

When moving or editing a post: keep its old slug as the file name, change formatting only, and list suggested content fixes in the pull request for the owner to approve. Technical claims are checked against primary sources (kernel docs, crate docs, standards) before they are changed.

## Where a change belongs

- **`site/`** holds everything personal: `site.config.ts`, palette (`src/styles/kolam.css`), logo, content.
- **`packages/astro-theme-payanam/`** and **`starter/`** stay generic: no owner name, brand, palette, logo or automotive topics (`scripts/check-starter-clean.mjs` enforces this). A new feature lives in the theme and is switched on from `site.config.ts`; a new option gets a default that leaves existing sites unchanged.
- Publishing the theme and starter: see `docs/theme-and-template.md`. What to build next, and in which order: `docs/roadmap.md`.

## Design rules

- **Lean**: zero JavaScript by default; a script loads only on the page that uses it. Native CSS and system fonts. Every page stays inside `scripts/check-budget.mjs`.
- **One centred column**: header, pages, lists and footer share one centred column (`.wrap`, `--column`); post pages put the contents list in the right margin (`.post-layout`). Layouts are fluid from 320 px phones to ultrawide screens.
- **Type scale**: `--step-0` to `--step-3` in `theme.css` (body 17 px on wide screens, 16 px on phones). Size changes are chosen by rendering the alternatives side by side first.
- **Code blocks**: use a language the highlighter knows; otherwise `text` with a `title`.
- **Accessible** (WCAG 2.2 AA): real links and buttons, 44 px touch targets, 4.5:1 text contrast, visible focus.
- **Own assets**: icons and drawings are original or permissively licensed with a notice; third-party brands appear as text links. Standards (ISO, AUTOSAR) are paraphrased and cited.
- **The site's own look**: theme features stay neutral; `site/` gives them the Kolam identity (palette, the logo's rounded loop and pulli dots in `src/styles/kolam.css` and `src/assets/`). Other sites may be studied for ideas, but they are not named in code, comments or commits.

## Git

- **`site` is the live branch**: every push to it deploys. Work on a branch (`feat/…`, `fix/…`, `docs/…`) and open a pull request into `site`. `main` holds only a README.
- Commit author and committer: `Rakuram E <blog.rakuram@gmail.com>`. A change written by an AI agent ends its message with that agent's `Co-Authored-By:` line. Commit messages and PR descriptions describe the change and nothing else.
- Force-pushes, branch deletions and changes to workflow permissions wait for the owner's go-ahead.
- Workflows: **Checks** runs on pull requests, **Deploy site** on pushes to `site`. Use only GitHub-made actions at their current major version, with the least `permissions` each job needs. Secrets live only in Actions secrets.

## Done

Both `site` and `starter` build, and `npm run check`, `npm run licenses` and `npm run audit` pass (CI runs the same on every pull request; a plugin with a known vulnerability is not added). For a visible change, look at the affected pages at phone and desktop width, in light and dark mode.

## Why things are this way

- Astro 7, not Quartz: the site is blog-, lab- and path-first, must stay lean, and doubles as a publishable theme.
- GitHub Pages via Actions from `site`; no custom domain yet (adding one later only changes `site` in `site/astro.config.ts`).
- The Resume page exists but is hidden with `draft: true`; draft pages are never published.
- Theme name is Payanam; it is published only after the site has run for about three months.
