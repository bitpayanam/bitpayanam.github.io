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
  /** Links shown in the footer. */
  social?: Link[];
  /** Licence line in the footer, e.g. "Code MIT · Words CC BY 4.0". */
  licenseNote?: string;
  /** Extra footer line, e.g. "Views are my own". */
  footerNote?: string;
  /** Base URL for "Edit on GitHub" links; the entry's file path is appended. */
  editBaseUrl?: string;
  /** Number of posts on the home page. */
  homePosts?: number;
  /** Newsletter signup form, posted straight to your provider. Off when left out. */
  newsletter?: {
    action: string;
    emailField?: string;
    title?: string;
    pitch?: string;
    note?: string;
  };
  /** Google Search Console HTML-tag verification: the `content` value of the tag Search Console gives. Off when left out. */
  googleSiteVerification?: string;
  /** Cookieless analytics. Off when left out. */
  analytics?: {
    goatcounter?: string;
    cloudflareToken?: string;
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
  /** Your own CSS files (paths relative to the project root), loaded after the theme's. */
  customCss?: string[];
  /** Routes the theme should not create, so you can write your own, e.g. ["/"]. */
  disableRoutes?: string[];
}
