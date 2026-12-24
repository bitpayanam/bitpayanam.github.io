// Loads every page of a built site in Chrome at phone, tablet, laptop and wide-screen sizes and checks the layout.
// Usage: node scripts/check-layout.mjs <dist> [base] [--quick] [--shots <dir>]
//   base     the site's base path, e.g. /My-Blog (default none)
//   --quick  eight sizes instead of all of them (one with larger browser text)
//   --shots  also save a screenshot of each page type at each size
//   --only   check only the pages whose path contains this text, e.g. --only /posts/
//   --wide-font  draw text in DejaVu Sans, as GitHub's runner does (wider than phone fonts), to see CI failures locally
// Needs Chrome: CHROME_PATH, else /usr/bin/google-chrome, else the installed "chrome" channel.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const dist = resolve(args.find((a, i) => !a.startsWith('--') && !a.startsWith('/') && !['--shots', '--only'].includes(args[i - 1])) ?? 'site/dist');
const flagValues = new Set(['--shots', '--only'].map((f) => args[args.indexOf(f) + 1]).filter((v, i) => args.includes(['--shots', '--only'][i])));
const base = (args.find((a) => a.startsWith('/') && !flagValues.has(a)) ?? '').replace(/\/$/, '');
const quick = args.includes('--quick');
const shotsAt = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : undefined;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
const wideFont = args.includes('--wide-font');

// Screen sizes in CSS pixels (width × height), from the smallest phones in use to ultrawide monitors and split screens.
const SIZES = [
  ['phone-small', 320, 568, true], ['phone-android', 360, 780, true], ['phone-375', 375, 667, true],
  ['phone-390', 390, 844, true], ['phone-412', 412, 915, true], ['phone-large', 430, 932, true],
  ['tablet-portrait', 768, 1024, true], ['tablet-820', 820, 1180, true], ['tablet-landscape', 1024, 768, true],
  ['tablet-large', 1024, 1366, true], ['tablet-air-landscape', 1180, 820, true], ['tablet-pro-landscape', 1366, 1024, true], ['laptop-720', 1280, 720, false], ['laptop-1366', 1366, 768, false],
  ['laptop-1440', 1440, 900, false], ['laptop-scaled', 1536, 730, false], ['desktop-1680', 1680, 1050, false],
  ['desktop-1920', 1920, 1080, false], ['desktop-2560', 2560, 1440, false], ['ultrawide', 3440, 1440, false],
  // Split screens (a browser's split view, or windows snapped side by side or one above the other), browser bars taken off.
  ['split-side-1536', 760, 650, false], ['split-side-1920', 952, 940, false], ['split-third-ultrawide', 1140, 1300, false],
  ['split-stacked-1536', 1536, 300, false], ['split-stacked-1920', 1920, 420, false], ['split-quarter-1920', 952, 420, false],
  // Larger browser text (the reader's own setting; 16 px is the default): 150 % on a laptop, 125 % on a wide screen and
  // 200 % on a phone (WCAG 1.4.4). Breakpoints are in em, so the side columns must wait for room at these sizes.
  ['text-150-laptop', 1280, 800, false, 24], ['text-125-1536', 1536, 900, false, 20], ['text-200-phone', 390, 844, true, 32],
];
const QUICK = new Set(['phone-small', 'phone-390', 'tablet-portrait', 'laptop-scaled', 'desktop-1920', 'split-side-1536', 'split-stacked-1536', 'text-150-laptop']);
const sizes = quick ? SIZES.filter(([n]) => QUICK.has(n)) : SIZES;

// Every built page, as a URL path.
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) { if (!['_astro', 'pagefind', 'og', '_payanam'].includes(n)) walk(f); }
    else if (n === 'index.html') pages.push(`${base}/${relative(dist, d).split('\\').join('/')}${d === dist ? '' : '/'}`.replace(/\/+/g, '/'));
  }
};
walk(dist);
pages.sort();
if (only) pages.splice(0, pages.length, ...pages.filter((p) => p.includes(only)));

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.xml': 'application/xml', '.wasm': 'application/wasm' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (base && p.startsWith(base)) p = p.slice(base.length) || '/';
  let f = join(dist, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream' });
  createReadStream(f).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

const require = createRequire(join(process.cwd(), 'package.json'));
const { chromium } = require('playwright-core');
const chromePath = process.env.CHROME_PATH ?? (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch(chromePath ? { executablePath: chromePath } : { channel: 'chrome' });

// Runs in the page; returns a list of problems, what is on the page and which checks had something to test.
const inspect = async (mobile) => {
  const vw = innerWidth, vh = innerHeight, out = [], ran = [];
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const scrolls = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return true; } return false; };
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : ''} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
  // 1. The page itself never scrolls sideways.
  if (document.documentElement.scrollWidth > vw + 1) out.push(`page is ${document.documentElement.scrollWidth}px wide`);
  // 2. Nothing sticks out of the screen unless it sits in its own scrolling frame.
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.visually-hidden, .sr-only, [popover]:not(:popover-open), dialog:not([open])')) continue;
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > vw + 1 || r.left < -1) && !scrolls(el) && visible(el)) { out.push(`sticks out (${Math.round(r.left)}–${Math.round(r.right)}): ${name(el)}`); break; }
  }
  // 3. Headings and the header keep their text inside their box.
  for (const el of document.querySelectorAll('h1, h2, h3, .site-header .wrap, .row-title')) {
    if (visible(el) && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'visible') out.push(`text wider than its box: ${name(el)}`);
  }
  // The site's name and tagline are never cut short from 320 px up.
  for (const el of document.querySelectorAll('.brand-name, .brand-tagline')) {
    if (vw >= 320 && visible(el) && el.scrollWidth > el.clientWidth + 1) out.push(`site name cut short: ${name(el)}`);
  }
  const header = document.querySelector('.site-header');
  // 140 px at the default text size; a reader who enlarges text gets a proportionally taller header.
  const textScale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
  if (header && header.getBoundingClientRect().height > 140 * Math.max(1, textScale)) out.push(`header is ${Math.round(header.getBoundingClientRect().height)}px tall`);
  // 4. Pictures fit their column.
  for (const img of document.querySelectorAll('main img')) {
    const p = img.parentElement.getBoundingClientRect(), r = img.getBoundingClientRect();
    if (visible(img) && r.width > p.width + 1 && !scrolls(img)) out.push(`picture wider than its column: ${img.alt.slice(0, 30)}`);
  }
  // 5. Buttons are big enough to tap on touch screens (the folded contents list is opened for this).
  const folded = document.querySelector('details.toc-mobile');
  if (folded) folded.open = true;
  if (mobile) for (const b of document.querySelectorAll('header button, header a, .nav-sheet a, .share-button, .site-footer a, .toc-mobile summary, .toc-mobile a, .toc-rail .toc a')) {
    const r = b.getBoundingClientRect();
    // Sub-entries of the folded contents list, and every entry of the list beside a post, may be 32 px tall (WCAG 2.2 AA
    // asks 24), so a landscape tablet fits the whole list; everything else 44 px.
    const min = b.closest('.toc-mobile .depth-3, .toc-rail') ? 31.5 : 43.5;
    if (visible(b) && (r.height < min || r.width < 24)) out.push(`tap target ${Math.round(r.width)}×${Math.round(r.height)}: ${name(b)}`);
  }
  if (folded) folded.open = false;
  // 6. The menu, once open, fits the window or scrolls inside it, so every link can be reached.
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('site-menu');
  if (menuBtn && menu && visible(menuBtn) && menu.showPopover) {
    menu.showPopover();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const m = menu.getBoundingClientRect();
    if (m.bottom > vh + 1 || m.top < -1) out.push(`open menu runs off the window (${Math.round(m.top)}–${Math.round(m.bottom)} of ${vh}px)`);
    if (menu.scrollHeight > menu.clientHeight + 1 && !['auto', 'scroll'].includes(getComputedStyle(menu).overflowY)) out.push('open menu is cut off and does not scroll');
    if (m.right > vw + 1 || m.left < -1) out.push('open menu sticks out sideways');
    menu.hidePopover();
  }
  // 7. The contents list beside a post fits the screen and shows where the reader is.
  const toc = document.querySelector('.toc');
  if (toc && visible(toc)) {
    const max = document.documentElement.scrollHeight - vh;
    for (const y of [0, max / 3, (2 * max) / 3, max]) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const t = toc.getBoundingClientRect();
      // Once it sticks to the top (after the first scroll), the whole list box is on screen.
      const stuck = Math.abs(t.top - parseFloat(getComputedStyle(toc).top)) < 2;
      if (stuck && t.bottom > vh + 1) out.push(`contents list runs ${Math.round(t.bottom - vh)}px below the screen at y=${Math.round(y)}`);
      if (vh >= 700 && toc.scrollHeight > toc.clientHeight) out.push(`contents list needs its own scrollbar at y=${Math.round(y)} (${toc.scrollHeight}/${toc.clientHeight}px)`);
      const cur = toc.querySelector('[aria-current]');
      if (!cur) out.push(`contents list marks no section at y=${Math.round(y)}`);
      else { const c = cur.getBoundingClientRect(); if (c.top < t.top - 1 || c.bottom > t.bottom + 1) out.push(`current section hidden in the contents list at y=${Math.round(y)}`); }
    }
    scrollTo(0, 0);
  }
  // 8. A post's cover picture keeps to the text's width, and its author line never pushes Share off the date's row.
  const cover = document.querySelector('.post-cover img');
  const prose = document.querySelector('.prose');
  if (cover && prose && visible(cover)) {
    const c = cover.getBoundingClientRect(), t = prose.getBoundingClientRect();
    if (c.right > t.right + 1 || c.left < t.left - 1) out.push(`cover picture wider than the text (${Math.round(c.left)}–${Math.round(c.right)} vs ${Math.round(t.left)}–${Math.round(t.right)})`);
  }
  // The post's heading block ends where its text ends, so Share lines up with the text's right edge.
  const dateline = document.querySelector('.post-dateline');
  if (dateline && prose && dateline.getBoundingClientRect().right > prose.getBoundingClientRect().right + 1) out.push('date line and Share run past the right edge of the text');
  // The text fills its column, so the gaps to the two side columns are equal in every font.
  const main = document.querySelector('.post-main');
  if (main && prose && prose.closest('.post-main') && Math.abs(main.getBoundingClientRect().right - prose.getBoundingClientRect().right) > 1) out.push('text narrower than its column');
  const wrap = document.querySelector('.site-header .wrap');
  if (main && wrap && vw >= 1280 && Math.abs(main.getBoundingClientRect().width - wrap.getBoundingClientRect().width) > 1) out.push('post column narrower than the header');
  // The date line: on narrow screens the author has a row of its own; Share always sits beside the date
  // and reading time, never below them.
  const date = document.querySelector('.post-date'), when = date?.closest('.post-when'), byline = document.querySelector('.post-byline'), share = date?.closest('.post-dateline')?.querySelector('.share-compact');
  if (date && when) {
    const d = date.getBoundingClientRect(), g = when.getBoundingClientRect();
    if (byline && vw < 576 && Math.abs(byline.getBoundingClientRect().top - d.top) < 2) out.push('author line shares the date row on a narrow screen');
    if (share && visible(share)) {
      const s = share.getBoundingClientRect();
      if (s.left < g.right - 1 || s.top >= g.bottom) out.push('Share drops below the date');
    }
  }
  // 9. Reading progress: empty at the top of the page (a lost scroll timeline would show it full).
  const bar = document.querySelector('.read-progress');
  if (bar && CSS.supports('animation-timeline: scroll()') && getComputedStyle(bar).display !== 'none') {
    scrollTo(0, 0); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const cp = getComputedStyle(bar, '::before').clipPath;
    if (!/inset\(0(px)? 100%/.test(cp)) out.push(`Reading progress not empty at the top (${cp})`);
    if (+getComputedStyle(bar).opacity > 0.05) out.push('Reading progress track shows before reading starts');
  }
  //    Beside a post the contents list's rule carries it instead: empty at the top too.
  const railList = document.querySelector('.toc-rail .toc');
  //    (Text shorter than two screens marks its first section from the start, and the fill agrees, so it is left out.)
  const longText = (document.querySelector('.post-read')?.getBoundingClientRect().height ?? 0) > 2 * vh;
  if (bar && railList && visible(railList) && longText) {
    scrollTo(0, 0); dispatchEvent(new Event('scroll')); await new Promise((r) => setTimeout(r, 250));
    const fill = getComputedStyle(railList, '::before');
    ran.push('contents list progress');
    if (fill.content !== 'none' && parseFloat(fill.height) > 1) out.push(`Contents list progress not empty at the top (${fill.height})`);
  }
  //    And full once the text's last line is on screen, whatever follows it (tags, footer); for text taller than the
  //    screen (shorter text needs no progress and keeps the line empty until its top passes the top of the screen).
  const text = document.querySelector('.post-read');
  //    Half way through the text the line is half full, and at the bottom of the page, by the footer, it is gone.
  if (bar && text && text.getBoundingClientRect().height > 2 * vh && getComputedStyle(bar).display !== 'none' && CSS.supports('animation-timeline: scroll()')) {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const b = text.getBoundingClientRect();
    scrollTo(0, b.top + scrollY + (b.height - vh) / 2); await frames();
    const left = parseFloat(getComputedStyle(bar, '::before').clipPath.match(/inset\(\S+ ([\d.]+)%/)?.[1] ?? '0');
    ran.push('reading progress half way');
    if (Math.abs(left - 50) > 5 || +getComputedStyle(bar).opacity < 0.95) out.push(`Reading progress not half full half way through the text (${100 - left}%)`);
    scrollTo(0, document.documentElement.scrollHeight); await frames();
    ran.push('reading progress gone at the footer');
    if (document.querySelector('.site-footer') && bar.getBoundingClientRect().bottom > 0.5) out.push('Reading progress still shows at the footer');
    scrollTo(0, 0); await frames();
  }
  //    The two side columns start level: on a post at the top and while scrolling, on the home page beside the log.
  const railR = document.querySelector('.toc-rail .toc'), railL = document.querySelector('.post-rail-in');
  const mainCol = document.querySelector('.post-main');
  if (railL && visible(railL) && mainCol && railL.getBoundingClientRect().right > mainCol.getBoundingClientRect().left) out.push('The left margin is not left of the post');
  if (railL && railR && visible(railL) && visible(railR)) {
    ran.push('side columns level');
    for (const y of [0, vh]) {
      scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const l = railL.getBoundingClientRect(), r = railR.getBoundingClientRect();
      if (l.bottom > 0 && Math.abs(l.top - r.top) > 2 && document.documentElement.scrollHeight > 4 * vh) out.push(`Side columns not level at ${y} px (${Math.round(l.top)} and ${Math.round(r.top)})`);
    }
    scrollTo(0, 0);
  }
  const homeL = document.querySelector('.home-grid > .rail-left'), homeR = document.querySelector('.home-grid > .rail-right');
  if (homeL && homeR && innerWidth >= 80 * parseFloat(getComputedStyle(document.documentElement).fontSize) && visible(homeL) && visible(homeR)) {
    ran.push('home side columns level');
    if (Math.abs(homeL.getBoundingClientRect().top - homeR.getBoundingClientRect().top) > 2) out.push('Home side columns not level');
  }
  //    The left margin's list is off the screen when the Read next cards come in.
  const margin = document.querySelector('.post-rail-in'), cards = document.querySelector('.read-next');
  if (margin && cards && visible(margin)) {
    scrollTo(0, cards.getBoundingClientRect().top + scrollY - vh + 2); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (text && text.getBoundingClientRect().height > 2 * vh) {
      ran.push('left margin leaves before Read next');
      if (margin.getBoundingClientRect().bottom > 1) out.push('The left margin still shows beside the Read next cards');
    }
    scrollTo(0, 0);
  }
  if (bar && document.querySelector('.post-body') && !text) out.push('Reading progress has no text to follow (.post-read is missing)');
  if (bar && text && text.getBoundingClientRect().height > vh && CSS.supports('animation-timeline: scroll()')) {
    const end = text.getBoundingClientRect().bottom + scrollY - vh + 2;
    if (end > vh && end < document.documentElement.scrollHeight - vh) {
      scrollTo(0, end); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const lineOn = getComputedStyle(bar).display !== 'none';
      const fill = lineOn ? getComputedStyle(bar, '::before').clipPath : '';
      if (lineOn) ran.push('reading progress full at the end');
      if (fill && !/^inset\(0(px)?( 0(px)?)*\)$|inset\(0(px)? 0%/.test(fill)) out.push(`Reading progress not full at the end of the text (${fill})`);
      scrollTo(0, 0);
    }
  }
  //    Beside a post the list's fill and its marked entry agree: at the end of the page the fill reaches the list's end
  //    and the last entry is marked; on the way, the fill ends between the marked entry and the next one.
  if (bar && railList && visible(railList) && railList.classList.contains('follow') && getComputedStyle(railList, '::before').content !== 'none') {
    const settle = () => new Promise((r) => setTimeout(r, 260));
    const marked = () => railList.querySelector('a[aria-current]');
    const fillH = () => parseFloat(getComputedStyle(railList).getPropertyValue('--toc-fill')) || 0;
    for (const at of [0.5, 1]) {
      scrollTo(0, (document.documentElement.scrollHeight - vh) * at); dispatchEvent(new Event('scroll')); await settle();
      const m = marked();
      if (!m) continue;
      const shown = [...railList.querySelectorAll('a')].filter((a) => a.offsetHeight > 0);
      const next = shown[shown.indexOf(m) + 1];
      const lo = m.offsetTop, hi = next ? next.offsetTop + next.offsetHeight : railList.scrollHeight;
      if (fillH() < lo - 2 || fillH() > hi + 2) out.push(`Contents list fill (${Math.round(fillH())}px) does not reach the marked entry (${Math.round(lo)}-${Math.round(hi)}px)`);
      if (at === 1 && next && document.documentElement.scrollHeight - vh > vh) out.push('Contents list: the last section is not marked at the end of the page');
    }
    scrollTo(0, 0); dispatchEvent(new Event('scroll'));
  }
  // 11. On touch screens a link inside a sentence keeps the sentence's line spacing: a 44 px tall box in a paragraph that
  //     wraps pushes its lines apart (seen in the journey log's demo line). Measured by laying the links out as plain
  //     inline text for a moment and comparing heights.
  if (mobile) {
    const plain = document.createElement('style');
    for (const para of document.querySelectorAll('main p')) {
      // Only paragraphs laid out as lines of text (a flex or grid paragraph has no lines to spread).
      if (!para.querySelector('a') || getComputedStyle(para).display !== 'block') continue;
      const lh = parseFloat(getComputedStyle(para).lineHeight) || parseFloat(getComputedStyle(para).fontSize) * 1.6;
      const styled = para.getBoundingClientRect().height;
      para.classList.add('__plain');
      plain.textContent = '.__plain a { display: inline !important; min-height: 0 !important; padding-block: 0 !important; }';
      document.head.append(plain);
      const bare = para.getBoundingClientRect().height;
      plain.remove();
      para.classList.remove('__plain');
      if (bare > lh * 1.5 && styled > bare * 1.3) out.push(`Touch-size link spreads the lines of "${para.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`);
    }
  }
  // 10. Glossary boxes (shown on hover with a mouse): each one stays on screen, opening leftward near the right edge.
  const terms = [...document.querySelectorAll('.prose a.term')];
  if (terms.length && !mobile) {
    const show = document.createElement('style');
    show.textContent = '.prose a.term::after { display: block !important; }';
    document.head.append(show);
    for (const t of terms) {
      t.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      const w = parseFloat(getComputedStyle(t, '::after').width);
      const b = t.getBoundingClientRect();
      const left = t.classList.contains('term-end') ? b.right - w : b.left;
      if (left < -1 || left + w > vw + 1) out.push(`Glossary box for "${t.textContent}" runs off screen`);
    }
    show.remove();
  }
  // 8. Back to top: hidden at the top of the page, shown (and 44 px) once the reader is two screens down,
  //    clear of the contents list it sits under on wide screens.
  const top = document.querySelector('.to-top');
  if (top && CSS.supports('animation-timeline: scroll()')) {
    const shown = () => getComputedStyle(top).visibility === 'visible' && +getComputedStyle(top).opacity > 0.5;
    const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    top.style.transition = 'none'; // measured at rest, not half way through its short animation
    scrollTo(0, 0); await settle();
    if (shown()) out.push('Back to top shows at the top of the page');
    if (document.documentElement.scrollHeight - vh > 2 * vh) {
      scrollTo(0, 2 * vh); await settle();
      // Narrower screens: off the text while reading on, back when scrolling up.
      const foot = document.querySelector('.site-footer');
      if (matchMedia('(max-width: 68.6875em)').matches && !(foot && foot.getBoundingClientRect().top < vh - 60)) {
        if (top.getBoundingClientRect().width > 1) out.push('Back to top covers the text while scrolling down');
        scrollTo(0, 2 * vh - 40); await settle();
      }
      const r = top.getBoundingClientRect();
      ran.push('back to top');
      if (!shown()) out.push('Back to top missing two screens down');
      else if (r.right > vw || r.bottom > vh || (mobile && (r.width < 43.5 || r.height < 43.5))) out.push(`Back to top off screen or too small (${Math.round(r.width)}×${Math.round(r.height)})`);
      const list = document.querySelector('.toc');
      if (list && visible(list)) {
        const l = list.getBoundingClientRect();
        if (l.bottom > r.top && l.top < r.bottom && l.left < r.right && l.right > r.left) out.push('Back to top covers the contents list');
      }
      scrollTo(0, 0); await settle();
    }
  }
  const has = [];
  if (document.querySelector('.read-progress')) has.push('reading progress half way', 'reading progress full at the end', 'reading progress gone at the footer');
  if (top) has.push('back to top');
  if (document.querySelector('.toc-rail .toc')) has.push('contents list progress');
  if (document.querySelector('.home-grid > .rail-left') && document.querySelector('.home-grid > .rail-right')) has.push('home side columns level');
  if (document.querySelector('.post-rail') && document.querySelector('.toc-rail .toc')) has.push('side columns level');
  if (document.querySelector('.post-rail')) has.push('left margin leaves before Read next');
  return { out, has, ran };
};

const problems = [];
const present = new Set(), tested = new Set();
const typeOf = (p) => p.replace(base, '').split('/').filter(Boolean)[0] ?? 'home';
const shot = new Set();
let n = 0;
const t0 = Date.now();
for (const [label, w, h, mobile, textPx] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile && w < 800, hasTouch: mobile });
  const page = await ctx.newPage();
  // The browser's default text size, as a reader would set it.
  if (textPx) await (await ctx.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: textPx, fixed: Math.round(textPx * 0.8125) } });
  for (const p of pages) {
    await page.goto(origin + p, { waitUntil: 'load' });
    if (wideFont) await page.addStyleTag({ content: ':root:root { --font: "DejaVu Sans", sans-serif; }' });
    await page.waitForTimeout(60);
    const { out, has, ran } = await page.evaluate(inspect, mobile);
    for (const msg of out) problems.push(`${label} ${w}×${h}  ${p}  ${msg}`);
    has.forEach((x) => present.add(x));
    ran.forEach((x) => tested.add(x));
    n++;
    const key = `${label}:${typeOf(p)}`;
    if (shotsAt && !shot.has(key)) {
      shot.add(key);
      mkdirSync(shotsAt, { recursive: true });
      await page.screenshot({ path: join(shotsAt, `${label}-${typeOf(p)}.png`) });
    }
  }
  await ctx.close();
}
await browser.close();
server.close();

// A check that finds nothing to test proves nothing: a feature on the site whose check never ran is a problem too.
if (!only) for (const x of present) if (!tested.has(x)) problems.push(`The check "${x}" never ran, though the feature is on the site: has its markup changed?`);

const secs = Math.round((Date.now() - t0) / 1000);
if (problems.length) {
  console.error(`Layout: ${problems.length} problem(s) in ${n} page loads (${pages.length} pages × ${sizes.length} sizes, ${secs}s):`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`Layout OK: ${pages.length} pages × ${sizes.length} sizes in ${relative(process.cwd(), dist)} (${secs}s).`);
