import type { MouseEvent, ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, type LinksFunction } from 'react-router';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { site } from './content/site.ts';
import mono from './fonts/ibm-plex-mono.woff2?url';
import sans from './fonts/inter-tight.woff2?url';
import { useArrival } from './lib/arrival.ts';
import { useOpening } from './lib/opening.ts';
import './styles/index.css';

export const links: LinksFunction = () => [
  { rel: 'preload', href: sans, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'preload', href: mono, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  // Browsers keep a tab icon for a long time. Count v up when the icon changes, or people who were here before see the old one.
  { rel: 'icon', href: '/favicon-48.png?v=2', type: 'image/png', sizes: '48x48' },
  { rel: 'icon', href: '/favicon.svg?v=2', type: 'image/svg+xml', sizes: 'any' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=2' },
];

/** Without scripts, the header can't notice that you scroll, so it stays solid. And the game can't start. */
const withoutScripts = '.header[data-top="true"]{z-index:10;background:var(--page)}.with-keys{display:none!important}';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f1f0fa" />
        <Meta />
        <Links />
        <noscript>
          <style>{withoutScripts}</style>
        </noscript>
      </head>
      <body>
        <div className="site">{children}</div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useArrival();
  useOpening();
  return (
    <>
      <a className="skip text-button" href="#main" onClick={skipHeader}>
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

/** The router would take the # for a new address, so the jump happens here. */
function skipHeader(event: MouseEvent) {
  const main = document.getElementById('main');
  if (!main) return;
  event.preventDefault();
  main.focus({ preventScroll: true });
  main.scrollIntoView();
}

/** Shows when the code of a page fails. A wrong address has its own page: routes/not-found.tsx. */
export function ErrorBoundary() {
  return (
    <main id="main">
      <title>This page doesn’t work</title>
      <div className="frame">
        <div className="lost split of-7-5 middle">
          <div className="stack">
            <h1 className="text-display">
              This page{' '}
              <br />
              doesn’t <span className="off">work.</span>
            </h1>
            <p className="text-intro">Something went wrong on my side. Load the page again, or tell me about it.</p>
            <div className="line-up">
              <a className="bracket" href="/">
                Go home
              </a>
              <a className="link text-button" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
