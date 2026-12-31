/** A finger or a mouse sends these when it presses something. */
const PRESS = ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'mousedown', 'mouseup', 'click'] as const;

const untilAwake = new AbortController();

/**
 * React wakes up the page bit by bit. If you press something in that moment, it first wakes up what you pressed, and the browser
 * waits: a tenth of a second or more on a slow phone. The menu doesn't need React, because the browser opens it by itself.
 * So until the header is awake, React doesn't hear of a press on the menu button.
 */
if (typeof window !== 'undefined' && 'popover' in HTMLElement.prototype) {
  for (const sign of PRESS) addEventListener(sign, keepFromReact, { capture: true, passive: true, signal: untilAwake.signal });
}

function keepFromReact(event: Event) {
  if (event.target instanceof Element && event.target.closest('[popovertarget]')) event.stopPropagation();
}

/** From here on, everything hears of a press on the menu button again. */
export function headerIsAwake() {
  untilAwake.abort();
}
