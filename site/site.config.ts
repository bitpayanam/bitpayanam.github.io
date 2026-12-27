import type { PayanamConfig } from 'astro-theme-payanam';
import logoSvg from './src/assets/logo.svg?raw';
// Garden stages drawn as a kolam taking shape: a dot under an open loop, a loop half drawn, a closed loop round its dots.
import seedSvg from './src/assets/stages/seed.svg?raw';
import growingSvg from './src/assets/stages/growing.svg?raw';
import settledSvg from './src/assets/stages/settled.svg?raw';
// Share-image corner: the logo's loop around each dot of a 3 × 3 pulli grid.
import ogKolamSvg from './src/assets/og-kolam.svg?raw';

// DEMO: the starter's demo posts, paths, projects, notes, TIL, journey, glossary, links and a Tamil post, shown next to
// your own so every feature can be seen working. Each demo page carries a "Demo" label and stays out of search engines,
// the sitemap and the RSS feed. Set DEMO to false to take them all out; drop this block once the real sections exist.
const DEMO = false;
const demoSections: Partial<PayanamConfig> = DEMO
  ? {
      demo: { content: '../starter/src/content' },
      paths: { title: 'Paths' },
      projects: { title: 'Lab', slug: 'lab' },
      notes: { title: 'Notes', stageIcons: { seed: seedSvg, growing: growingSvg, settled: settledSvg } },
      til: { title: 'Today I learned' },
      journey: { title: 'Journey' },
      glossary: { title: 'Glossary' },
      links: { title: 'Useful links' },
      locales: { ta: { label: 'தமிழ்' } },
      navMore: [
        { label: 'Paths', href: '/paths/' },
        { label: 'Lab', href: '/lab/' },
        { label: 'Notes', href: '/notes/' },
        { label: 'Today I learned', href: '/til/' },
        { label: 'Journey', href: '/journey/' },
        { label: 'Glossary', href: '/glossary/' },
        { label: 'Useful links', href: '/links/' },
      ],
    }
  : {};

const config: PayanamConfig = {
  title: 'A Bit Payanam',
  tagline: 'பயணங்கள் · journeys',
  description: 'Learning in public on the road from automotive diagnostics to software-defined vehicles.',
  author: 'Rakuram E',
  lang: 'en',
  logoSvg,
  nav: [
    { label: 'Posts', href: '/posts/' },
    { label: 'Agent skills', href: '/skills/' },
    { label: 'Tags', href: '/tags/' },
    { label: 'About me', href: '/about/' },
  ],
  hero: {
    kicker: 'Learning in public',
    title: 'Every bit has a story. Every journey has a lesson.',
    text: 'What I learn about automotive software, written down one bit at a time.',
    primary: { label: 'Start reading', href: '/posts/' },
    secondary: { label: 'What I am on now', href: '/now/' },
  },
  // currentStop: { text: 'What you are working on now', href: '/now/' },
  social: [
    { label: 'GitHub', href: 'https://github.com/bitpayanam' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rakuram' },
  ],
  licenseNote: 'Code MIT · Words CC BY 4.0 · Views are my own',
  footerNote: 'Independent personal site. Trademarks belong to their owners.',
  // The fuller footer: one line about the site, three columns of links, when it was last built.
  footer: {
    columns: [
      { title: 'Read', links: [{ label: 'Posts', href: '/posts/' }, { label: 'Tags', href: '/tags/' }, { label: 'Glossary', href: '/glossary/' }, { label: 'All pages', href: '/slashes/' }] },
      { title: 'About', links: [{ label: 'About me', href: '/about/' }, { label: 'Now', href: '/now/' }, { label: 'Agent skills', href: '/skills/' }] },
      { title: 'Follow', links: [{ label: 'RSS feed', href: '/rss.xml' }, { label: 'GitHub', href: 'https://github.com/bitpayanam' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rakuram' }, { label: 'YouTube', href: 'https://www.youtube.com/@bitpayanam' }] },
    ],
    updated: true,
    colophon: '/colophon/',
    dots: true,
  },
  // Google Search Console ownership check (public value, safe to commit).
  googleSiteVerification: 'Ajrb0y6Q9R58NyBYbEnwr859-ctIe88udj_xiMK3jQk',
  customCss: ['./src/styles/kolam.css'],
  search: { dialog: true },
  // A Share button on posts: under the title and at the end.
  share: true,
  toTop: true,
  browserColors: { light: '#f7f3ea', dark: '#0e1a17' },
  touchIcon: true,
  seo: { robots: true, tagMinPosts: 2, shortTitles: true, alternateNames: ['Bit Payanam', 'bitpayanam'] },
  readingProgress: true,
  // How sure a post is (its `confidence`), above the title, and its `check` questions at the end.
  confidence: true,
  checkYourself: true,
  // Two to four lines before a long guide, from its `inShort` list; posts without the list show nothing.
  inShort: true,
  // A post's left margin on wide screens: its path or series with "you are here", then what to read next.
  postRail: true,
  // /skills/: the agent skills in bitpayanam/SKILLS (cloned into .skills by `npm run skills`), a card and a page each.
  skills: {
    title: 'Agent skills',
    intro: 'Reusable AI-agent skills, kept in one place and installable into the major AI coding tools.',
    source: './.skills/skills',
    sourceUrl: 'https://github.com/bitpayanam/SKILLS/tree/main/skills/{name}',
    // The page lists the latest three changes; the rest are on GitHub.
    historyUrl: 'https://github.com/bitpayanam/SKILLS/commits/main/skills/{name}',
    stages: ['Learn', 'Build', 'Check', 'Share'],
    install: [
      { label: 'Claude Code', all: '/plugin install bitpayanam-skills --marketplace bitpayanam/skills', one: '/plugin install bitpayanam-skills --marketplace bitpayanam/skills', note: 'Every skill as one plugin; this one then runs as /bitpayanam-skills:{name}.' },
      { label: 'Any agent, from a clone', all: 'git clone https://github.com/bitpayanam/SKILLS.git && cd SKILLS\n./scripts/install.sh user', one: 'git clone https://github.com/bitpayanam/SKILLS.git && cd SKILLS\n./scripts/install.sh user', note: 'Installs for Claude Code, GitHub Copilot, OpenAI Codex, Gemini CLI, Cursor and Windsurf; on Windows run .\\scripts\\install.ps1 -Scope user.' },
    ],
    worksWith: ['Claude Code', 'claude.ai', 'GitHub Copilot', 'OpenAI Codex', 'Gemini CLI', 'Cursor', 'Windsurf'],
  },
  // /slashes/: every page in one list, linked from the footer.
  slashes: true,
  tocRail: 'centre',
  // Side columns on the home page: Now (first list on pages/now.md), the path I am on, a year of writing, and a
  // glossary word used in my posts, the newest post's first.
  homeRails: { now: { warnAfter: 45 }, path: true, year: true, questions: true, lab: true, term: { title: 'Word of the week', from: 'posts', side: 'left' } },
  // The home page's stream as a journey log: posts, today-I-learned entries and notes, by month; demo entries folded.
  homeLog: { count: { one: 'stop', other: 'stops' }, demo: 'folded' },
  // Marks on the home page and posts: the logo's rounded loop set on its point.
  mark: 'diamond',
  structuredData: { authorUrl: '/about/' },
  // A 1200×630 share image per page, in the Kolam palette: text in the middle (it survives the crops chat apps make),
  // framed by the Kolam drawing in two corners.
  ogImage: { background: '#f7f3ea', text: '#1c1b19', muted: '#5e584e', accent: '#a8441f', accent2: '#1f6f5c', pattern: ogKolamSvg, patternSize: 200, layout: 'centre' },
  // Code blocks: the language in each frame; long lines wrap on phones, scroll on wider screens.
  code: { languageLabel: true, wrap: 'phones' },
  markdown: {
    // Drawn when the site is built; Chrome starts only for pages with a ```mermaid block.
    mermaid: {
      light: { background: '#fffdf8', primaryColor: '#efe8da', primaryBorderColor: '#5e584e', primaryTextColor: '#1c1b19', secondaryColor: '#f7f3ea', tertiaryColor: '#fffdf8', lineColor: '#5e584e', edgeLabelBackground: '#fffdf8' },
      dark: { background: '#15231f', primaryColor: '#1e2e29', primaryBorderColor: '#b3ac9f', primaryTextColor: '#ece7dc', secondaryColor: '#0e1a17', tertiaryColor: '#15231f', lineColor: '#b3ac9f', edgeLabelBackground: '#15231f' },
    },
    wavedrom: true,
    math: true,
    // A YouTube address alone on its line becomes a video; nothing loads from YouTube until it is played.
    youtube: true,
    // [[wikilinks]] between garden notes (on with the demo notes).
    wikilinks: DEMO,
    // The first mention of a glossary term in a page links to it, with its definition on hover or focus.
    glossaryTerms: true,
    headingLinks: true,
  },
  ...demoSections,
  // Switch on after the stars clean-up; notes go in src/content/links.yaml. Add { label: 'Links', href: '/links/' } to nav.
  // links: { githubUser: 'rakurame96', title: 'Useful links' },
  // Learning paths, once the first one is written in src/content/paths/ (add { label: 'Paths', href: '/paths/' } to nav):
  // paths: { title: 'Paths' },
  // Home-lab builds at /lab/, once the first is written in src/content/projects/ (add { label: 'Lab', href: '/lab/' } to nav):
  // projects: { title: 'Lab', slug: 'lab' },
  // Garden notes, once the first is written in src/content/notes/ (add { label: 'Notes', href: '/notes/' } to nav
  // and wikilinks: true under markdown):
  // Tamil pages under /ta/, once the first post with lang: ta is written (put it in src/content/posts/ta/):
  // locales: { ta: { label: 'தமிழ்', title: '…', description: '…' } },
  // Page slots: Uses and Colophon are pages (src/content/pages/; Uses is a draft until written); these three are collections:
  // til: { title: 'Today I learned' },
  // journey: { title: 'Journey' },
  glossary: { title: 'Glossary' },
  // notes: { title: 'Notes', stageIcons: { seed: seedSvg, growing: growingSvg, settled: settledSvg } },
  // Turn these on when the accounts exist:
  // Kit form: open the form in Kit, choose Embed → HTML and copy the form's action URL.
  // Optionally let the form redirect after signing up to https://bitpayanam.github.io/newsletter/thanks/
  // newsletter: {
  //   action: 'https://app.kit.com/forms/<form-id>/subscriptions',
  //   title: '…',
  //   pitch: '…',
  //   provider: { label: 'Kit', href: 'https://kit.com/privacy' },
  // },
  // analytics: { goatcounter: 'bitpayanam' },
  // privacy: { contact: { label: '…', href: 'mailto:…' } },  // switch on together with analytics; write your own words in src/content/pages/privacy.md
  // comments: { giscus: { repo: 'bitpayanam/bitpayanam.github.io', repoId: '…', category: 'Comments', categoryId: '…' } },
};

export default config;
