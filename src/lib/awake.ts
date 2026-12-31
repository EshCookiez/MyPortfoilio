import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False in the finished HTML and while the page wakes up, true right after.
 * Use it for things only the browser knows, such as what stands after the ? in the address.
 */
export function useAwake() {
  return useSyncExternalStore(never, () => true, () => false);
}
