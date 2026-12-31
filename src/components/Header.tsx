import { useEffect, useRef, useSyncExternalStore, type FocusEvent, type MouseEvent } from 'react';
import { pages } from '../content/pages.ts';
import { places, site } from '../content/site.ts';
import { headerIsAwake } from '../lib/early-press.ts';
import { onFlight, whereTo } from '../lib/glide.ts';
import { usePath } from '../lib/path.ts';
import { Cookie } from './Cookie.tsx';
import { SiteLink } from './SiteLink.tsx';

/** The logo, the five places to go, and that JV is open to work. On small screens the links move into a menu. */
export function Header() {
  const path = usePath();
  const isHome = path === pages.home.path;
  const { atTop, section } = useReadingPlace();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(headerIsAwake, []);

  // iPhones that stop at iOS 16 don't know popovers. They get the same menu from a script.
  useEffect(() => {
    if ('popover' in HTMLElement.prototype) return;
    void import('../lib/old-menu.ts').then(({ openMenuByHand }) => {
      if (button.current && menu.current) openMenuByHand(button.current, menu.current);
    });
  }, []);

  const links = places.map(({ id, label }) => {
    if (isHome) return { id, label, to: `/#${id}`, current: id === section ? ('true' as const) : undefined };
    if (id === 'work') return { id, label, to: pages.work.path, current: workPlace(path) };
    return { id, label, to: `/#${id}`, current: undefined };
  });

  return (
    <header className="header" data-top={isHome ? atTop : undefined}>
      <div className="frame header-in">
        <SiteLink className="logo" to={isHome ? '/#top' : '/'} aria-label={`${site.name}, home`}>
          <Cookie />
        </SiteLink>
        <div className="header-nav">
          <nav className="nav" aria-label="Main">
            {links.map(({ id, label, to, current }) => (
              <SiteLink key={id} to={to} aria-current={current}>
                {label}
              </SiteLink>
            ))}
          </nav>
          <span className="open-to text-label">{site.openTo}</span>
        </div>
        <button className="menu-button text-label" type="button" popoverTarget="menu" ref={button}>
          <span className="when-closed">Menu</span>
          <span className="when-open">Close</span>
        </button>
      </div>
      {/* The browser opens and closes a popover by itself, so the menu works before the scripts have loaded. */}
      <nav
        id="menu"
        className="menu"
        aria-label="Menu"
        popover="auto"
        ref={menu}
        onClick={closeAfterChoice}
        onBlur={closeAfterLeaving}
      >
        {links.map(({ id, label, to, current }) => (
          <SiteLink key={id} className="text-title" to={to} aria-current={current}>
            {label}
          </SiteLink>
        ))}
        <span className="open-to text-label">{site.openTo}</span>
      </nav>
    </header>
  );
}

/** Marks Work: as the page itself on All work, and as the part of the site you are in on a case study. */
function workPlace(path: string) {
  if (path === pages.work.path) return 'page' as const;
  const isCase = Object.values(pages).some((page) => page.path === path && path.startsWith(`${pages.work.path}/`));
  return isCase ? ('true' as const) : undefined;
}

function closeAfterChoice(event: MouseEvent<HTMLElement>) {
  if (event.target instanceof Element && event.target.closest('a')) event.currentTarget.hidePopover();
}

function closeAfterLeaving({ currentTarget: menu, relatedTarget: next }: FocusEvent<HTMLElement>) {
  // The menu button closes the menu itself. Closing it here as well would open it again.
  const isOutside = next instanceof Element && !menu.contains(next) && !next.matches('[popovertarget]');
  if (isOutside) menu.hidePopover();
}

/** Whether the page is still at its top, and which section of the home page is being read. */
function useReadingPlace() {
  const place = useSyncExternalStore(onMove, readPlace, () => 'top/');
  const [top, section] = place.split('/');
  return { atTop: top === 'top', section };
}

function onMove(tell: () => void) {
  addEventListener('scroll', tell, { passive: true });
  addEventListener('resize', tell);
  const forget = onFlight(tell);
  return () => {
    removeEventListener('scroll', tell);
    removeEventListener('resize', tell);
    forget();
  };
}

/** The section being read is the last one whose heading is above 40% of the window. On the way to another one, that one counts. */
function readPlace() {
  const line = innerHeight * 0.4 + whereTo() - scrollY;
  const section = [...places].reverse().find(({ id }) => {
    const heading = document.getElementById(id);
    return heading !== null && heading.getBoundingClientRect().top < line;
  });
  return `${scrollY < 8 ? 'top' : ''}/${section?.id ?? ''}`;
}
