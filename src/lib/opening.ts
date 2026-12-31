import { useEffect, useLayoutEffect, useRef } from 'react';
import { EVERY_BIT, isInView } from './motion.ts';
import { usePath } from './path.ts';
import { watch } from './watch.ts';

/** delay and end are as motion.css says, in milliseconds from the moment the move starts. */
type Move = { animation: Animation; effect: KeyframeEffect; delay: number; end: number };

/** These play as one: all moves in them start when the thing itself is in view. */
const TOGETHER = '.shot, .phone, .read, .scroll, .bars > *, .work-row, .marks > *, .footer';
/** Things that come into view together start a little after each other, and the last one no later than this, in milliseconds. */
const NEXT = 90;
const LAST = 720;
/** Until you see it, a move has this delay, in milliseconds. That is eleven days. */
const NEVER = 1e9;
/** Pictures of things that open. They wait until they are there, but not longer than this. */
const PICTURES = '.shot, .phone';
const PATIENCE = 3000;
/** The dark part of the home page. Its edge is all that moves, so it starts with the first bit of it. */
const EDGE = '[data-theme="dark"]';
/** How much of a thing you see when it starts. A picture needs more, or you miss what happens in it. */
const enough = (thing: Element) => (thing.matches(PICTURES) ? 0.4 : thing.matches(EDGE) ? 0 : 0.2);

/**
 * Every move on the site plays by itself, and motion.css starts them all when a page opens. What you can't see yet goes back
 * to its beginning here, and plays as soon as you see it. When it is done, it stays open. On a slow connection this script
 * comes late, and by then most moves are over. Those that nobody has seen go back to their beginning too.
 *
 * First it reads, and then it only writes. Each time a page is read right after a change, the browser works it out again, and
 * with a hundred moves that keeps a phone busy. That is also why it asks for `currentTime` and not for `playState`.
 *
 * Where this script doesn't run, nothing waits, and everything is open.
 */
export function useOpening() {
  const path = usePath();
  const last = useRef(path);

  // The picture you clicked grows into the next page, or back into its card (components/Grows.tsx). It is open, and stays open.
  useLayoutEffect(() => {
    const from = last.current;
    last.current = path;
    if (!isGrowing()) return;
    for (const picture of document.querySelectorAll(`.wide-shot, .shot[href="${from}"], .work-row[href="${from}"] .thumb`))
      for (const move of picture.getAnimations({ subtree: true })) move.finish();
  }, [path]);

  useEffect(() => {
    if (!('getAnimations' in document)) return;
    // A page in a tab behind this one plays when you come to it.
    const isBehind = document.hidden;
    const things = new Map<Element, Move[]>();
    for (const animation of document.getAnimations()) {
      const { effect } = animation;
      const target = effect instanceof KeyframeEffect && effect.target;
      // The line in the header goes along with the scroll, and a page change is the browser's own.
      if (!target || !(animation instanceof CSSAnimation) || animation.timeline !== document.timeline || target === document.documentElement) continue;
      const thing = target.closest(TOGETHER) ?? target;
      const { delay = 0, endTime } = effect.getComputedTiming();
      const move = { animation, effect, delay, end: Number(endTime) };
      const others = things.get(thing);
      if (others) others.push(move);
      else things.set(thing, [move]);
    }

    // Not with pause() and play(): then Safari's engine starts many moves as if they had never waited, and you miss them.
    const close = (thing: Element) => things.get(thing)?.forEach(({ effect }) => effect.updateTiming({ delay: NEVER }));
    const start = (thing: Element, after = 0) =>
      things.get(thing)?.forEach(({ animation, effect, delay }) => {
        // The browser drops them all when someone asks for less motion.
        if (animation.currentTime === null) return;
        animation.onfinish = () => animation.cancel();
        // In this order, or it is over for a moment, and says so.
        animation.currentTime = 0;
        effect.updateTiming({ delay: delay + after });
      });
    /** It plays since the page came. Once it is open, the page is as if nothing had moved. */
    const leave = (thing: Element) =>
      things.get(thing)?.forEach(({ animation, end }) => {
        if (Number(animation.currentTime) >= end) animation.cancel();
        else animation.onfinish = () => animation.cancel();
      });

    const waiting = new Set<Element>();
    const eyes = watch(
      (entries) => {
        const seen: Element[] = [];
        const [width, height] = [innerWidth, innerHeight];
        for (const entry of entries) {
          const { target, boundingClientRect: box } = entry;
          const isOnScreen = box.top < height && box.bottom > 0 && box.left < width && box.right > 0;
          if (waiting.has(target)) {
            if (!entry.isIntersecting || !isInView(entry, enough(target))) continue;
            waiting.delete(target);
            seen.push(target);
          } else if (!isOnScreen) {
            // The page has just opened, and this is further down, or up.
            close(target);
            waiting.add(target);
            continue;
          } else if (missing(target).length) {
            close(target);
            seen.push(target);
          } else leave(target);
          eyes.unobserve(target);
        }
        const pause = Math.min(NEXT, LAST / seen.length);
        seen.forEach((thing, i) => {
          if (missing(thing).length) void arrival(thing).then(() => requestAnimationFrame(() => start(thing)));
          else start(thing, i * pause);
        });
      },
      // Not what is behind the header, or only just comes in. The first is a share, or in a very low window (zoomed in five times)
      // there would be nothing left to see things in.
      { rootMargin: '-8% 0px -48px', threshold: EVERY_BIT },
    );
    const look = () => {
      for (const thing of things.keys()) eyes.observe(thing);
    };
    if (isBehind) {
      for (const thing of things.keys()) {
        close(thing);
        waiting.add(thing);
      }
      document.addEventListener('visibilitychange', look, { once: true });
    } else look();

    // Someone gets there with the keyboard before it is open. Then it is, at once.
    const reach = ({ target }: FocusEvent) => {
      if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
      for (const thing of things.keys()) {
        if (!thing.contains(target) && !target.contains(thing)) continue;
        eyes.unobserve(thing);
        things.get(thing)?.forEach(({ animation }) => animation.cancel());
        waiting.delete(thing);
        things.delete(thing);
      }
    };
    addEventListener('focusin', reach);

    return () => {
      eyes.disconnect();
      document.removeEventListener('visibilitychange', look);
      removeEventListener('focusin', reach);
      // The footer stays when the page changes.
      for (const thing of waiting) start(thing);
    };
  }, [path]);
}

/** Whether the browser is changing pages with a picture that grows. */
function isGrowing() {
  return CSS.supports('selector(:active-view-transition)') && document.documentElement.matches(':active-view-transition');
}

/** Its pictures that are still on their way. */
function missing(thing: Element) {
  return thing.matches(PICTURES) ? [...thing.querySelectorAll('img')].filter(({ complete }) => !complete) : [];
}

/** Waits for those. */
function arrival(thing: Element) {
  const loads = missing(thing).map((picture) => new Promise((done) => ['load', 'error'].forEach((end) => picture.addEventListener(end, done, { once: true }))));
  return Promise.race([Promise.all(loads), new Promise((done) => setTimeout(done, PATIENCE))]);
}
