// SPDX-License-Identifier: MIT

export interface Link {
  label: string;
  href: string;
}

export interface PayanamConfig {
  /** Site name shown in the header and the <title>. */
  title: string;
  /** Short line under the title, e.g. a translation or motto. */
  tagline?: string;
  /** Default meta description. */
  description: string;
  /** Author name for RSS and meta tags. */
  author: string;
  /** Language of the site, e.g. "en". */
  lang?: string;
  /** Raw SVG markup for the logo mark (import it with `?raw`). A neutral mark is used when left out. */
  logoSvg?: string;
  /** Header navigation. */
  nav: Link[];
  /** More links, shown only in the menu sheet; with any, the menu button shows at every width. */
  navMore?: Link[];
  /**
   * How the menu opens on phones (and holds navMore on wider screens):
   * "card" a small card under the menu button (default), "panel" a panel under the header,
   * "sheet" a sheet from the bottom of the screen, within reach of the thumb.
   */
  menuStyle?: 'card' | 'panel' | 'sheet';
  /** Home page hero. */
  hero?: {
    kicker?: string;
    title: string;
    text?: string;
    primary?: Link;
    secondary?: Link;
  };
  /** A one-line "what I'm doing now" strip on the home page. */
  currentStop?: { text: string; href?: string };
  /**
   * Side columns on the home page, built from content you already keep. From 1280 px wide they sit in the margins
   * beside the posts; on narrower screens the left column follows the intro and the right one follows the posts.
   * A block shows only when its content exists. Off when left out.
   */
  homeRails?: {
    /** Left: the first list on pages/now.md, one line per item (an item's bold opening when it has one). */
    now?: boolean | { title?: string; items?: number; /** Days after which the build log warns that pages/now.md is old. Off when left out. */ warnAfter?: number };
    /** Left: a learning path's stops, written and planned. Default: the first path in progress. Needs `paths`. */
    path?: boolean | { title?: string; id?: string };
    /**
     * Right: the last weeks as a grid of dots, 13 to a row, with a ring round each week that has a post, and a larger
     * dotted loop round the week of the 10th, 25th, 50th, 100th… post.
     */
    year?: boolean | { title?: string; weeks?: number };
    /** Right: open questions from questions.yaml, then answered ones linked to the post that answers them. Your own only, once there are any. */
    questions?: boolean | { title?: string; items?: number };
    /** Left: projects being worked on (active, paused, ideas), with the date of their last post. Needs `projects`. */
    lab?: boolean | { title?: string; items?: number };
    /**
     * Right: one glossary term, a new one each week the site is built. Needs `glossary`. `from: 'posts'` takes only the
     * terms your posts use, the newest post's first and its most used term before the others, and links to that post.
     * Default 'glossary': every term in the order of glossary.yaml. `side: 'left'` puts it in the left margin on wide
     * screens, under `now`; on narrower screens it stays after the log. Default 'right'.
     */
    term?: boolean | { title?: string; from?: 'glossary' | 'posts'; side?: 'left' | 'right' };
  };
  /**
   * The home page's stream as a journey log: posts, "today I learned" entries and notes (when those options are on),
   * newest first, grouped by month, each kind with its own mark. Off when left out: the home page lists the latest posts.
   */
  homeLog?: boolean | {
    title?: string;
    /** Entries shown. Default 8. */
    entries?: number;
    /** Words for the count after each month, e.g. { one: 'stop', other: 'stops' }. Default entry / entries. */
    count?: { one: string; other: string };
    /** "folded": demo entries (option `demo`) step aside for your own and are counted on one line. Default "mixed". */
    demo?: 'mixed' | 'folded';
  };
  /**
   * A post's `confidence` (exploring, tested, settled) as a label above its title. `labels` changes the words,
   * `notes` the line shown on hover and to screen readers. Off when left out.
   */
  confidence?: boolean | {
    labels?: Partial<Record<'exploring' | 'tested' | 'settled', string>>;
    notes?: Partial<Record<'exploring' | 'tested' | 'settled', string>>;
  };
  /** A post's `check` questions at its end, each answer folded until opened (no script). Off when left out. */
  checkYourself?: boolean | { title?: string };
  /**
   * A post's `inShort` list as a small box before the text: two to four lines for a long guide, so a reader knows
   * what it holds and the author can recall it later. Posts without the list show nothing. Off when left out.
   */
  inShort?: boolean | { title?: string };
  /**
   * The left margin of a post on wide screens: where the post sits on its path or in its series ("you are here"),
   * then what to read next (the path's next post, then posts sharing the most tags). It stands level with the contents list.
   * "Read next" also follows every post as cards. Off when left out.
   */
  postRail?: boolean | { readNext?: number; readNextTitle?: string };
  /** Shape of the marks on the home page and posts (written stops, weeks, log entries): "circle" (default) or "diamond", a rounded square on its point. */
  mark?: 'circle' | 'diamond';
  /** Links shown in the footer. */
  social?: Link[];
  /**
   * A fuller footer: the site's name and one line about it, columns of links, and a bottom line with the licence,
   * when the site was last built and a way back to the top. Off when left out: one line of links.
   */
  footer?: {
    /** One line under the site's name. Default: `description`; "" hides it. */
    about?: string;
    /** Columns of links. Default: "Read" (the menu, and All pages when `slashes` is on) and "Follow" (RSS and `social`). */
    columns?: { title: string; links: Link[] }[];
    /** "Updated <date the site was built>" in the bottom line. */
    updated?: boolean;
    /** Address of a page about how the site is made, linked in the bottom line. */
    colophon?: string;
    /** A row of small dots across the top of the footer. */
    dots?: boolean;
  };
  /** Licence line in the footer, e.g. "Code MIT · Words CC BY 4.0". */
  licenseNote?: string;
  /** Extra footer line, e.g. "Views are my own". */
  footerNote?: string;
  /** Base URL for "Edit on GitHub" links; the entry's file path is appended. */
  editBaseUrl?: string;
  /** Number of posts on the home page. */
  homePosts?: number;
  /** Newsletter signup form, posted straight to your provider (e.g. Kit). Off when left out. */
  newsletter?: {
    /** The form's action URL, e.g. https://app.kit.com/forms/1234567/subscriptions */
    action: string;
    /** Name of the email field. Kit uses "email_address" (the default). */
    emailField?: string;
    title?: string;
    pitch?: string;
    note?: string;
    /** Provider name and link for the privacy page, e.g. { label: 'Kit', href: 'https://kit.com/privacy' }. */
    provider?: Link;
  };
  /** Google Search Console HTML-tag verification: the `content` value of the tag Search Console gives. Off when left out. */
  googleSiteVerification?: string;
  /** Cookieless analytics. Off when left out. */
  analytics?: {
    /** GoatCounter site code: the "code" in https://code.goatcounter.com */
    goatcounter?: string;
    cloudflareToken?: string;
  };
  /** A /privacy/ page listing the services switched on above, with your own words from pages/privacy.md on top. Off when left out. */
  privacy?: {
    /** Where readers can ask questions, e.g. an email link. */
    contact?: Link;
  };
  /** giscus comments on posts. Off when left out. */
  comments?: {
    giscus?: {
      repo: string;
      repoId: string;
      category: string;
      categoryId: string;
    };
  };
  /** Search opens in a dialog from the header button and Ctrl/Cmd-K; /search/ stays as fallback. Off when left out. */
  search?: { dialog?: boolean };
  /**
   * A Share button on posts, under the title and at the end: the device's share sheet on phones,
   * a copied link elsewhere. Its small script loads only on post pages. Default false.
   */
  share?: boolean;
  /**
   * A round "Back to top" button at the bottom right, shown once the reader has scrolled about a screen.
   * Where it would float over the text (narrower screens) it hides while the reader scrolls down and returns on
   * scrolling up and in the footer. CSS, plus a few lines of script for that; browsers without scroll-driven animations leave it out. Default false.
   */
  toTop?: boolean;
  /**
   * Colours phone browsers give their address bar and tabs (theme-color), one for light and one for dark mode; usually
   * the page background. They follow the site's light/dark switch. Off when left out.
   */
  browserColors?: { light: string; dark: string };
  /**
   * An icon for phone home screens and bookmarks (apple-touch-icon, 180 × 180), drawn at build time from
   * public/favicon.svg on the light browser colour (white without one). Default false.
   */
  touchIcon?: boolean;
  /** Search-engine housekeeping. Each part is off when left out. */
  seo?: {
    /** Serve /robots.txt that lets every crawler in and names the sitemap. Leave off if public/robots.txt exists. */
    robots?: boolean;
    /**
     * Tag pages with fewer of your own posts than this ask search engines not to index them (and leave the sitemap):
     * a tag page with one post only repeats that post's listing. Readers still reach them from posts and /tags/.
     */
    tagMinPosts?: number;
    /** Leave the site name out of titles that would run past 60 characters, where search results cut them. */
    shortTitles?: boolean;
    /**
     * Other names for the site, most preferred first (WebSite alternateName). Search results show a site name above each
     * result; when the title is not chosen, Google considers these before falling back to the address.
     */
    alternateNames?: string[];
  };
  /**
   * How far through a post's text the reader is (from its first line at the top of the screen to its last line at the
   * bottom): a thin line at the top of the screen; where the contents list sits beside the post, its rule fills instead
   * (see `wide`). It leaves when the footer comes into view.
   * CSS only. Default false.
   */
  readingProgress?: boolean | {
    /** Where the contents list sits beside the post: fill its rule ('contents', default), the top line ('top'), or both. */
    wide?: 'contents' | 'top' | 'both';
  };
  /**
   * Where the contents list beside a post sits on wide screens while it follows the reader:
   * "top" of the window, or "centre", held at the height that centres its longest state, so it does
   * not move as sections open. Without JavaScript it stays at the top. Default "top".
   */
  tocRail?: 'top' | 'centre';
  /** Markdown extras, all rendered when the site is built. Off when left out. */
  /** Code blocks (Expressive Code: highlighting per language and a copy button are always on). */
  code?: {
    /** Show the language (e.g. "Rust") in the frame of blocks without a title. Default false. */
    languageLabel?: boolean;
    /**
     * Wrap long lines instead of scrolling sideways: true everywhere, "phones" only on narrow screens.
     * One block can still set `wrap` or `wrap=false` in its code fence. Default false.
     */
    wrap?: boolean | 'phones';
  };
  markdown?: {
    /** ```mermaid blocks to inline SVG. Needs the optional `mermaid` and `playwright-core` packages and Chrome at build time. */
    mermaid?: boolean | MermaidOptions;
    /**
     * YouTube videos: an address alone on its line (or <YouTube> in MDX) shows the video's still, stored with the site,
     * and loads the player from youtube-nocookie.com only when it is pressed. Listed on /privacy/.
     */
    youtube?: boolean;
    /** ```wavedrom blocks to inline SVG timing diagrams. */
    wavedrom?: boolean;
    /** $inline$ and $$display$$ maths with KaTeX; its stylesheet loads only on pages with maths. */
    math?: boolean;
    /** [[note-id]] and [[note-id|label]] links to garden notes. */
    wikilinks?: boolean;
    /**
     * The first mention of each term from src/content/glossary.yaml in a page links to the glossary, and shows the
     * term's definition in a small box on hover or keyboard focus (Escape closes it). Not in headings, links or code.
     */
    glossaryTerms?: boolean;
    /**
     * A small link icon after each h2–h4 heading of a Markdown page, shown on hover, so a reader can copy a link to that
     * one section. Not on touch screens, where the contents list links every section.
     */
    headingLinks?: boolean;
  };
  /**
   * Demo content shown next to your own while you try the theme out, e.g. { content: '../starter/src/content' }.
   * Wrap each collection's loader in withDemo() in src/content.config.ts. Demo pages carry a "Demo" label, are kept out of
   * search engines, the sitemap and the RSS feed, and all go away when this option is removed.
   */
  demo?: { content: string };
  /** /links/: your GitHub stars plus notes from the `links` collection. Off when left out. */
  links?: {
    /** GitHub user whose public stars are listed (fetched when the site is built). */
    githubUser?: string;
    title?: string;
    intro?: string;
  };
  /** /paths/: learning paths from the `paths` collection. Off when left out. */
  paths?: { title?: string; intro?: string };
  /** Project pages from the `projects` collection. Off when left out. */
  projects?: {
    title?: string;
    intro?: string;
    /** URL segment, e.g. "lab" for /lab/. Default "projects". */
    slug?: string;
  };
  /**
   * /skills/: agent skills, one card each and a page of their own, read from folders that each hold a SKILL.md
   * (the open Agent Skills format), such as a clone of your skills repository. Off when left out.
   */
  skills?: {
    title?: string;
    intro?: string;
    /** URL segment. Default "skills". */
    slug?: string;
    /**
     * The folder holding one folder per skill, from the project root. Default "./src/content/skills". When it sits at
     * the top of its own git repository (a clone of your skills repository), each skill's page lists what changed,
     * from that repository's commits ("chore…" commits left out).
     */
    source?: string;
    /** Where a skill's files can be read online; "{name}" stands for the skill. */
    sourceUrl?: string;
    /** How many of the latest changes a skill's page lists. Default 3; 0 leaves the list out. */
    changes?: number;
    /** Where all changes can be read, linked below the list when there are more; "{name}" stands for the skill. */
    historyUrl?: string;
    /** Ways to install, in order: `all` installs every skill (shown on the index), `one` a single skill ("{name}"). */
    install?: { label: string; all?: string; one?: string; note?: string }[];
    /** Stages of work, in order, for `metadata.stage`; once skills sit in two or more, the index can be filtered by them. */
    stages?: string[];
    /** Tools the skills work with, named on the index and on each skill's page. */
    worksWith?: string[];
    /** A .zip of each skill's folder, for apps that take a skill as an upload. Default true. */
    zip?: boolean;
  };
  /** Garden notes from the `notes` collection, at /notes/. Off when left out. */
  notes?: {
    title?: string;
    intro?: string;
    /** A link graph on the notes index, drawn at build time. Default true. */
    graph?: boolean;
    /** Previews of linked notes on hover and focus, on note pages only. Default true. */
    previews?: boolean;
    /** Your own SVG icons for the stages (use currentColor). Default: simple circles. */
    stageIcons?: Partial<Record<'seed' | 'growing' | 'settled', string>>;
  };
  /** /til/: short "today I learned" entries from the `til` collection. Off when left out. */
  til?: { title?: string; intro?: string };
  /** /journey/: a timeline from the `journey` collection. Off when left out. */
  journey?: { title?: string; intro?: string };
  /** /slashes/: every page of the site in one list, your pages (about, now, uses…) first, then the sections; linked from the footer. Off when left out. */
  slashes?: boolean | { title?: string; intro?: string };
  /** /glossary/: terms from the `glossary` collection. Off when left out. */
  glossary?: { title?: string; intro?: string };
  /** A 1200×630 share image for every post, page and note, made at build time. Off when left out. */
  ogImage?: boolean | OgImageOptions;
  /** JSON-LD for posts (BlogPosting) and the site's author (Person). Off when left out. */
  structuredData?: {
    /** The author's main page, e.g. "/about/". */
    authorUrl?: string;
    /** Profiles that identify the author. Default: the `social` links. */
    sameAs?: string[];
  };
  /** More languages, e.g. { ta: { label: 'தமிழ்' } }. The default language stays at the root, others live under /<code>/. Off when left out. */
  locales?: Record<string, LocaleOptions>;
  /** Your own CSS files (paths relative to the project root), loaded after the theme's. */
  customCss?: string[];
  /** Routes the theme should not create, so you can write your own, e.g. ["/"]. */
  disableRoutes?: string[];
}

export interface MermaidOptions {
  /** Mermaid theme variables for light and dark renders. */
  light?: Record<string, string>;
  dark?: Record<string, string>;
  /** Path to a Chrome or Chromium binary. Default: the installed Chrome (or the CHROME_PATH environment variable). */
  executablePath?: string;
}

export interface OgImageOptions {
  /** Colours, as hex. Default: neutral light colours. */
  background?: string;
  text?: string;
  muted?: string;
  accent?: string;
  accent2?: string;
  /** The top-right corner: true draws the theme's dot grid, false nothing, a string your own SVG (square viewBox). Default false. */
  pattern?: boolean | string;
  /** Size of the corner drawing in px of the 1200×630 image, 80–400. Default 200. */
  patternSize?: number;
  /**
   * "left" (default): the title runs along the left edge. "centre": site, title and date sit in the middle 600 px,
   * so they survive the square and near-square crops that chat apps make of link previews.
   */
  layout?: 'left' | 'centre';
  /**
   * Use one image of your own for every page instead of drawing them, e.g. "/share.png" in public/
   * (1200×630 suggested). A page can still set its own with `image` in its front matter.
   */
  image?: string;
  /** Address shown in the corner, e.g. "you.github.io". Default: the host of `site`. */
  domain?: string;
}

export interface LocaleOptions {
  /** Name of the language in itself, shown in the switch, e.g. "தமிழ்". */
  label: string;
  /** Site title and description in this language. */
  title?: string;
  description?: string;
  /** Interface words; any left out fall back to the built-in set for this language, then to English. */
  ui?: Partial<Record<string, string>>;
}
