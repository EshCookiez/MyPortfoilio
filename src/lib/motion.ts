/** Matches for people who asked their device for less motion. Then nothing on the site moves by itself. */
export function lessMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)');
}

/** For an observer that has to look again with every bit that comes into view. */
export const EVERY_BIT = Array.from({ length: 21 }, (_, i) => i / 20);

/** Enough of it is in view: this share of it, or it fills this share of the window. */
export function isInView({ intersectionRatio, intersectionRect, rootBounds }: IntersectionObserverEntry, share: number) {
  return intersectionRatio >= share || intersectionRect.height >= (rootBounds?.height ?? innerHeight) * share;
}
