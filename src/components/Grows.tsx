import { ViewTransition, type ReactNode } from 'react';

/**
 * Not in Safari, nor in any browser on an iPhone, until it has been tried on a real one: there the next page opens at once.
 * A test version of their engine crashed when words on the page were edited during the move (see Footer.tsx).
 */
const share = globalThis.navigator?.vendor?.startsWith('Apple') ? 'none' : 'open';

/**
 * Open: when a page closes with one of these and the next page opens with one of the same name,
 * the first picture grows into the second. Every other change of page happens at once.
 */
export function Grows({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ViewTransition name={name} share={share} default="none">
      {children}
    </ViewTransition>
  );
}
