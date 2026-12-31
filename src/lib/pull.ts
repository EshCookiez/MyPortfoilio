import { useEffect, useRef } from 'react';
import { lessMotion } from './motion.ts';

/** How near a mouse has to come, and how far the button then leans at most, in pixels. */
const NEAR = 24;
const LEAN = 6;

/** For the two buttons that matter most: they lean toward a mouse that comes near. */
export function usePull<Button extends HTMLElement>() {
  const button = useRef<Button>(null);

  useEffect(() => {
    const it = button.current;
    const section = it?.closest('section');
    if (!it || !section) return;
    const calm = lessMotion();

    const lean = (event: PointerEvent) => {
      const around = it.offsetParent?.getBoundingClientRect();
      if (!around || event.pointerType !== 'mouse' || calm.matches) return letGo();
      // From the middle of the button to the mouse. Its own place counts, not where it leans right now.
      const x = event.clientX - around.left - it.offsetLeft - it.offsetWidth / 2;
      const y = event.clientY - around.top - it.offsetTop - it.offsetHeight / 2;
      const isNear = Math.abs(x) < it.offsetWidth / 2 + NEAR && Math.abs(y) < it.offsetHeight / 2 + NEAR;
      it.style.translate = isNear ? `${share(x, it.offsetWidth)}px ${share(y, it.offsetHeight)}px` : '';
    };
    const letGo = () => {
      it.style.translate = '';
    };

    section.addEventListener('pointermove', lean);
    section.addEventListener('pointerleave', letGo);
    return () => {
      section.removeEventListener('pointermove', lean);
      section.removeEventListener('pointerleave', letGo);
    };
  }, []);

  return button;
}

/** All of LEAN at the edge of the button, less nearer to its middle. */
function share(distance: number, size: number) {
  return Math.round(Math.max(-1, Math.min(1, distance / (size / 2))) * LEAN * 10) / 10;
}
