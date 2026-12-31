import { lessMotion } from './motion.ts';

/** With these you take over, and the page stays where it is. */
const HANDS = ['wheel', 'pointerdown', 'keydown'] as const;
/** The page has arrived when this share of the window is left. From there it only settles. */
const ALMOST = 0.25;
/** Between two frames it moves on by this much at most, in milliseconds. After a hiccup it doesn't jump ahead. */
const HICCUP = 40;

/** How long it takes, in milliseconds. A place that is four times as far takes about twice as long. */
export const timeFor = (way: number) => 400 + 9 * Math.sqrt(way);
/** How far it is at a moment, both from 0 to 1: soon at speed, and a soft landing. */
export const progress = (moment: number) => 1 - (1 - moment ** 1.5) ** 4;

let goal: number | undefined;
let stop = () => {};
const listeners = new Set<(isFlying: boolean) => void>();

/** The place on the page that counts, in pixels from its top: where it is, or already where it is going. */
export function whereTo() {
  return goal ?? scrollY;
}

/** Tells when the page takes off for another place, and when it has arrived. In between, everything only flies past. */
export function onFlight(tell: (isFlying: boolean) => void) {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
}

/**
 * Turns a jump on this page into a glide. Call it right before the jump. When all code has run, and before anything is drawn,
 * the page goes back to where it was, and moves from there to where the jump ended.
 * For people who asked for less motion, it stays a jump.
 */
export function glide() {
  if (lessMotion().matches) return;
  const from = scrollY;
  queueMicrotask(() => {
    const to = scrollY;
    if (Math.abs(to - from) < 1) return;
    scrollTo(0, from);
    fly(from, to);
  });
}

function fly(from: number, to: number) {
  stop();
  goal = to;
  const way = Math.abs(to - from);
  const almost = innerHeight * ALMOST;
  let isFlying = false;
  const tell = (flies: boolean) => {
    if (flies === isFlying) return;
    isFlying = flies;
    for (const listener of listeners) listener(flies);
  };
  tell(way > almost);

  let next = 0;
  let before: number | undefined;
  let moment = 0;
  let last = scrollY;
  const step = (now: number) => {
    // Something else moved the page, like the scroll bar or a screen reader.
    if (Math.abs(scrollY - last) > 2) return stop();
    moment = Math.min(1, moment + Math.min(HICCUP, now - (before ?? now)) / timeFor(way));
    before = now;
    const left = (to - from) * (1 - progress(moment));
    scrollTo(0, to - left);
    last = scrollY;
    if (Math.abs(left) < almost) tell(false);
    if (moment < 1) next = requestAnimationFrame(step);
    else stop();
  };
  next = requestAnimationFrame(step);

  const hands = new AbortController();
  // The key that chose the link may still be down.
  const takeOver = (event: Event) => {
    if (!(event instanceof KeyboardEvent && event.repeat)) stop();
  };
  for (const hand of HANDS) addEventListener(hand, takeOver, { signal: hands.signal, passive: true });

  stop = () => {
    cancelAnimationFrame(next);
    hands.abort();
    goal = undefined;
    tell(false);
  };
}
