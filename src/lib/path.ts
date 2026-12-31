import { useLocation } from 'react-router';

/** The address of this page. The build puts a slash at its end and the browser doesn't, so it goes. */
export function usePath() {
  return useLocation().pathname.replace(/(.)\/$/, '$1');
}
