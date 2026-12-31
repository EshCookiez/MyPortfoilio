import { onFlight } from './glide.ts';

/**
 * An IntersectionObserver that closes its eyes while the page glides to another place (lib/glide.ts), or everything on the way
 * would play while it flies past. When the page arrives, it looks again.
 */
export function watch(tell: IntersectionObserverCallback, options: IntersectionObserverInit) {
  const things = new Set<Element>();
  const eyes = new IntersectionObserver(tell, options);
  const forget = onFlight((isFlying) => {
    if (isFlying) eyes.disconnect();
    else for (const thing of things) eyes.observe(thing);
  });

  return {
    observe(thing: Element) {
      things.add(thing);
      eyes.observe(thing);
    },
    unobserve(thing: Element) {
      things.delete(thing);
      eyes.unobserve(thing);
    },
    disconnect() {
      forget();
      eyes.disconnect();
    },
  };
}
