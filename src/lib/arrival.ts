import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { glide } from './glide.ts';

/**
 * After a jump inside the site, the keyboard and the screen reader go on from the new place:
 * the heading named after the # in the address, or else the top heading of the new page.
 * The router does the scrolling, right after this. To a place on the same page, the page then glides.
 * A layout effect, because the other kind waits until a picture is done growing.
 */
export function useArrival() {
  const { pathname, hash, key } = useLocation();
  const how = useNavigationType();
  const last = useRef({ pathname, key });

  useLayoutEffect(() => {
    const from = last.current;
    last.current = { pathname, key };
    if (from.key === key) return; // the first page: the browser takes care of that one

    const samePage = from.pathname === pathname;
    if (samePage && how === 'POP') return; // Back and Forward on one page only scroll
    if (samePage) glide();
    const named = hash && how !== 'POP' ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    const target = named ?? document.querySelector<HTMLElement>('h1');
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [pathname, hash, key, how]);
}
