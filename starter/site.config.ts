import type { PayanamConfig } from 'astro-theme-payanam';

// Everything personal lives in this one file. Change it, then replace the demo content in src/content.
const config: PayanamConfig = {
  title: "Jane's Journey",
  tagline: 'notes from the road',
  description: 'A learning-in-public blog built with the Payanam theme.',
  author: 'Jane Doe',
  lang: 'en',
  nav: [
    { label: 'Posts', href: '/posts/' },
    { label: 'Paths', href: '/paths/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'About', href: '/about/' },
  ],
  navMore: [
    { label: 'Tags', href: '/tags/' },
    { label: 'Links', href: '/links/' },
    { label: 'Skills', href: '/skills/' },
    { label: 'Now', href: '/now/' },
    { label: 'Today I learned', href: '/til/' },
    { label: 'Journey', href: '/journey/' },
    { label: 'Glossary', href: '/glossary/' },
    { label: 'Uses', href: '/uses/' },
    { label: 'Colophon', href: '/colophon/' },
  ],
  hero: {
    kicker: 'Learning in public',
    title: 'Small steps, written down.',
    text: 'Notes from learning embedded programming one project at a time.',
    primary: { label: 'Read the posts', href: '/posts/' },
    secondary: { label: 'About me', href: '/about/' },
  },
  currentStop: { text: 'Reading sensor data over I2C', href: '/now/' },
  social: [{ label: 'GitHub', href: 'https://github.com/' }],
  // A fuller footer: one line about the site, columns of links (from the menu and `social`), the build date.
  footer: { updated: true },
  licenseNote: 'Code MIT · Words CC BY 4.0',
  search: { dialog: true },
  // A Share button on posts: under the title and at the end.
  share: true,
  toTop: true,
  browserColors: { light: '#ffffff', dark: '#111418' },
  touchIcon: true,
  seo: { robots: true, tagMinPosts: 2, shortTitles: true, alternateNames: ['Jane Journey'] },
  readingProgress: true,
  // How sure a post is (its `confidence`), above the title, and its `check` questions at the end.
  confidence: true,
  checkYourself: true,
  inShort: true,
  // A post's left margin on wide screens: its path or series with "you are here", then what to read next.
  postRail: true,
  // /slashes/: every page in one list, linked from the footer.
  slashes: true,
  tocRail: 'centre',
  // Side columns on the home page: Now (first list on pages/now.md), the path you are on, and a year of writing.
  homeRails: { now: true, path: true, year: true, questions: true, lab: true, term: { from: 'posts' } },
  // The home page's stream as a journey log: posts, today-I-learned entries and notes, grouped by month.
  homeLog: true,
  structuredData: { authorUrl: '/about/' },
  ogImage: { pattern: true, layout: 'centre' },
  // A second language: posts with lang: ta live under /ta/; the header gets a switch.
  locales: { ta: { label: 'தமிழ்' } },
  code: { languageLabel: true, wrap: 'phones' },
  markdown: { mermaid: true, wavedrom: true, math: true, wikilinks: true, youtube: true, glossaryTerms: true, headingLinks: true },
  // Add githubUser to list your public GitHub stars as well.
  paths: { intro: 'Posts in the order to read them.' },
  projects: { intro: 'Things on the bench, and things that left it.' },
  til: {},
  journey: { intro: 'The road so far.' },
  glossary: {},
  notes: { intro: 'Short notes that link to each other and grow over time.' },
  links: { title: 'Useful links', intro: 'Tools and references I keep coming back to.' },
  // Agent skills: one folder per skill with a SKILL.md, in src/content/skills/ (or a clone of your skills repository).
  skills: {
    intro: 'Skills I wrote for AI coding agents: what each one does, and how to install it.',
    stages: ['Learn', 'Build', 'Check', 'Share'],
    install: [{ label: 'skills CLI', all: 'npx skills add your-name/skills', one: 'npx skills add your-name/skills --skill {name}' }],
    worksWith: ['Claude Code', 'GitHub Copilot', 'OpenAI Codex', 'Cursor'],
  },
  // editBaseUrl: 'https://github.com/you/your-repo/edit/main/',
  // newsletter: { action: 'https://app.kit.com/forms/123/subscriptions', pitch: 'One email a month.', provider: { label: 'Kit', href: 'https://kit.com/privacy' } },
  // analytics: { goatcounter: 'your-code' },
  // privacy: { contact: { label: 'Email me', href: 'mailto:you@example.com' } },  // lists the services above at /privacy/
  // comments: { giscus: { repo: 'you/repo', repoId: '…', category: 'Comments', categoryId: '…' } },
  // customCss: ['./src/styles/custom.css'],
};

export default config;
