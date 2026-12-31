// Runs after the build. Vercel serves dist/client as plain files, so this puts the last ones in place,
// and stops the build of the live site while something is still missing.
import { createHash } from 'node:crypto';
import { existsSync, globSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { beforeLaunch } from '../src/content/open-questions.ts';
import { pages, type Page } from '../src/content/pages.ts';
import { site } from '../src/content/site.ts';
import { forOldBrowsers } from './old-browsers.ts';

const OUT = 'dist/client';
const all: Page[] = Object.values(pages);

// The host shows 404.html for every address it doesn't know.
renameSync(`${OUT}/404/index.html`, `${OUT}/404.html`);
rmSync(`${OUT}/404`, { recursive: true });
// The router's page for addresses without a file. Every page here has one.
rmSync(`${OUT}/__spa-fallback.html`, { force: true });

const missing = all.filter(({ path }) => path !== pages.notFound.path && !existsSync(`${OUT}${path}/index.html`));
if (missing.length) throw new Error(`These pages were not built: ${missing.map(({ path }) => path).join(', ')}`);

checkLinks();
for (const file of htmlFiles()) {
  const html = readFileSync(file, 'utf8');
  // One script at the end, not two: between them, the browser would stop to paint, and be ready later.
  const { page, start } = letScriptsWait(html);
  writeFileSync(file, page.replace('</body>', () => `<script>${helpOldBrowsers(html)}\n${start}</script></body>`));
}

// Search engines get every page that has a description.
const urls = all.filter(({ description }) => description).map(({ path }) => `  <url><loc>${site.address}${path}</loc></url>`);
writeFileSync(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${site.address}/sitemap.xml\n`);

if (beforeLaunch.length) {
  console.log(`\nBefore this can go live (src/content/open-questions.ts):\n${beforeLaunch.map((line) => `  - ${line}`).join('\n')}\n`);
  if (process.env.VERCEL_ENV === 'production') {
    console.error('Stopped: this is the build for the live site, and the list above is not empty.');
    process.exit(1);
  }
}

function htmlFiles() {
  return globSync('**/*.html', { cwd: OUT, exclude: ['play/**'] }).map((file) => `${OUT}/${file.replaceAll('\\', '/')}`);
}

/** Every link to this site, and every picture, must lead to something that was built. */
function checkLinks() {
  const pageAt = new Map(
    htmlFiles().map((file) => [
      file.slice(OUT.length).replace(/(\/index)?\.html$/, '') || '/',
      readFileSync(file, 'utf8').replaceAll(site.address, ''),
    ]),
  );
  const broken: string[] = [];
  for (const [address, html] of pageAt) {
    const links = [...html.matchAll(/ (?:href|src|content)="(\/[^"]*)"/g)].map(([, link = '']) => link);
    const pictures = [...html.matchAll(/ srcset="([^"]+)"/gi)].flatMap(([, set = '']) => set.split(', ').map((one) => one.replace(/ .*/, '')));
    for (const link of new Set([...links, ...pictures])) {
      const [, path = '', id] = /^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/.exec(link) ?? [];
      const target = pageAt.get(path);
      // Every browser knows #top by itself.
      const isThere = target === undefined ? existsSync(OUT + path) : !id || id === 'top' || target.includes(` id="${id}"`);
      if (!isThere) broken.push(`${address}: ${link}`);
    }
  }
  if (broken.length) throw new Error(`These links lead nowhere:\n  ${broken.join('\n  ')}`);
  console.log(`${pageAt.size} pages, every link and picture leads somewhere.`);
}

/**
 * Old browsers load their styles on top of the normal ones, and show the page once they are there. It says so in a script at the
 * end of the page: in the head, it would make every browser wait for the styles before it reads on.
 */
function helpOldBrowsers(html: string) {
  const [, href] = /<link rel="stylesheet" href="(\/assets\/[^"]+)"\/>/.exec(html) ?? [];
  if (!href) throw new Error('This page has no styles. Adapt helpOldBrowsers().');
  const css = forOldBrowsers(readFileSync(OUT + href, 'utf8'));
  const old = `/assets/old-${createHash('sha256').update(css).digest('hex').slice(0, 8)}.css`;
  writeFileSync(OUT + old, css);

  return `if (!CSS.supports('container-type', 'inline-size')) {
  const { style } = document.documentElement;
  style.visibility = 'hidden';
  const show = () => { style.visibility = ''; };
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '${old}', onload: show, onerror: show }));
}`;
}

/**
 * The pages work before their scripts run, so the scripts wait: until the pictures in view are there and the browser
 * has painted, or until someone clicks or types. Otherwise they share a slow phone's connection with the portrait,
 * and it shows a second later. React Router has no setting for this, so it happens here, in the finished HTML.
 */
function letScriptsWait(html: string) {
  const preload = /<link rel="modulepreload" href="([^"]+)"\/>/g;
  const files = [...html.matchAll(preload)].map(([, href]) => href);
  const tag = '<script type="module" async="">';
  if (files.length < 3 || html.split(tag).length !== 2) throw new Error('React Router writes its scripts in a new way. Adapt letScriptsWait().');

  const start = `{
  // At the top of the home page the header is see-through, and a choice closes the menu. Until Header.tsx looks after both, this does.
  const header = document.querySelector('.header');
  addEventListener('scroll', () => {
    const top = String(scrollY < 8);
    if (header.dataset.top && header.dataset.top !== top) header.dataset.top = top;
  }, { passive: true });
  const menu = document.getElementById('menu');
  menu.addEventListener('click', ({ target }) => {
    if (target.closest('a')) menu.hidePopover?.();
  });

  let started = false;
  // The screens at the top of a case study stand up once their pictures are there. They wait the way src/lib/opening.ts does it.
  const top = (document.querySelector('.scene.wide')?.getAnimations?.({ subtree: true }) ?? []).map((move) => ({ move, delay: move.effect.getTiming().delay }));
  for (const { move } of top) move.effect.updateTiming({ delay: 1e9 });
  const start = () => {
    if (started) return;
    started = true;
    for (const { move, delay } of top) {
      if (move.playState === 'idle') continue;
      move.currentTime = 0;
      move.effect.updateTiming({ delay });
    }
    const later = document.getElementById('later');
    for (const href of later.dataset.files.split(' ')) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }));
    document.body.append(Object.assign(document.createElement('script'), { type: 'module', text: later.text }));
  };
  for (const sign of ['pointerdown', 'keydown']) addEventListener(sign, start);
  addEventListener('load', () => {
    // A tab in the background never says that it has painted.
    setTimeout(start, 500);
    new PerformanceObserver(start).observe({ type: 'paint', buffered: true });
  });
}`;
  return { page: html.replaceAll(preload, '').replace(tag, `<script type="text/plain" id="later" data-files="${files.join(' ')}">`), start };
}
