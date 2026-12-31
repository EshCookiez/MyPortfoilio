import { useEffect, useEffectEvent, useRef } from 'react';
import { EVERY_BIT, isInView, lessMotion } from '../../lib/motion.ts';
import { decoded } from '../../lib/pictures.ts';
import { turntable, type Turntable } from '../../lib/turntable.ts';
import { watch } from '../../lib/watch.ts';
import { acts, type ActName } from './acts.ts';
import type { Act } from './player.ts';

/** Something drawn on the page itself for a screen, which can change. */
type Drawing = { canvas: HTMLCanvasElement; onChange: () => void };

/** How far the view turns, in radians: while the object opens, and toward the mouse. */
const TURNING = 0.12;
const SIDEWAYS = 0.07;
const UPWARD = 0.04;
/** How fast the view follows the mouse, in milliseconds. It gives the object some weight. */
const FOLLOW = 90;
/** Between two frames it moves on by this much at most, in milliseconds. A slow phone still keeps the time, and after a hiccup it doesn't jump ahead. */
const HICCUP = 120;
/** On a slow connection, the picture comes when you have looked at an empty place this long, in milliseconds. */
const PATIENCE = 2000;

/**
 * Opens an object by itself as soon as you see it. Put the ref on the place it stands in. When it has been out of view, it
 * opens again. You can turn it with the mouse or a finger (lib/turntable.ts), also while it opens.
 *
 * The place holds a picture of the open object. It shows wherever the object can't be drawn or shouldn't move
 * (`data-still`), and never before the object itself (`data-waits`).
 * With `draw` the object shows that drawing on its screen instead of a picture.
 */
export function useAct(name: ActName, draw?: () => Promise<Drawing>) {
  const stage = useRef<HTMLDivElement>(null);
  const start = useEffectEvent(() => draw?.());

  useEffect(() => {
    const place = stage.current;
    const around = place?.closest<HTMLElement>('.act');
    if (!place || !around) return;

    const calm = lessMotion();
    let act: Act | undefined;
    let table: Turntable | undefined;
    let wanted = false;
    /** Which try to open it is the latest. An older one that is still loading then gives up. */
    let latest = 0;
    let failed = false;
    let next = 0;
    let last = 0;
    let late = 0;
    /** 0 is closed, 1 is open. */
    let moment = 0;
    let isSeen = false;
    let mouse = { x: 0, y: 0 };
    let view = { side: 0, up: 0 };

    const show = () => act?.draw(moment, view.side + (1 - moment) ** 2 * TURNING, view.up, table?.turn());

    const step = (time: number) => {
      const passed = Math.min(HICCUP, time - last);
      last = time;
      if (isSeen) moment = Math.min(1, moment + passed / acts[name].time);
      const share = 1 - Math.exp(-passed / FOLLOW);
      const left = { side: mouse.x * SIDEWAYS - view.side, up: mouse.y * UPWARD - view.up };
      view = { side: view.side + left.side * share, up: view.up + left.up * share };
      const isTurning = table?.step(passed);
      show();
      const isDone = (!isSeen || moment === 1) && !isTurning && Math.abs(left.side) + Math.abs(left.up) < 0.0004;
      next = isDone ? 0 : requestAnimationFrame(step);
    };
    const go = () => {
      if (next || !act) return;
      last = performance.now();
      next = requestAnimationFrame(step);
    };

    const close = () => {
      latest++;
      cancelAnimationFrame(next);
      next = 0;
      act?.end();
      table?.end();
      act = table = undefined;
      delete place.dataset.live;
      place.querySelector('canvas')?.remove();
    };

    const showPicture = () => {
      place.dataset.still = '';
    };
    /** Leaves it at the picture. */
    const stand = () => {
      failed = true;
      showPicture();
    };

    const open = async () => {
      const mine = ++latest;
      const canvas = document.createElement('canvas');
      canvas.ariaHidden = 'true';
      place.append(canvas);
      // Asked before anything loads: without it there is nothing to load for.
      const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      const drop = () => {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
      };
      try {
        if (!gl) throw new Error('No fast WebGL here');
        const { load, screens } = acts[name];
        const wide = place.clientWidth * Math.min(2, devicePixelRatio);
        const [{ openAct }, recording, drawing] = await Promise.all([import('./player.ts'), load(), start()]);
        const showings = drawing
          ? [{ picture: drawing.canvas }]
          : await Promise.all(screens.map(async ({ name: file, ...when }) => ({ picture: await decoded(file, wide * 0.6), ...when })));
        if (mine !== latest) return drop();
        const opened = await openAct(gl, recording, showings, () => {
          // The browser took its 3D away.
          close();
          showPicture();
        });
        if (mine !== latest) {
          opened.end();
          return canvas.remove();
        }
        act = opened;
        table = turntable(place, go);
        if (drawing)
          drawing.onChange = () => {
            act?.replace(0, drawing.canvas);
            // You may have turned the screen away.
            table?.home();
          };
        clearTimeout(late);
        // You are looking at the picture already. Then it doesn't close first.
        if ('still' in place.dataset) moment = 1;
        delete place.dataset.still;
        show();
        place.dataset.live = '';
        go();
      } catch {
        drop();
        if (mine === latest) stand();
      }
    };

    // Ready before you get there, and put away again when you are as far past it
    if (!calm.matches) place.dataset.waits = '';
    const near = watch(
      (entries) => {
        const soon = !!entries[entries.length - 1]?.isIntersecting && !calm.matches;
        if (soon === wanted || failed) return;
        if (soon && savesData()) return stand();
        wanted = soon;
        if (soon) void open();
        else close();
      },
      { rootMargin: '80% 0px' },
    );
    near.observe(around);

    // It starts when half of it is in view, or when it fills half of the window.
    const eyes = watch(
      (entries) => {
        // A busy phone may report a few at once. Only the last one is true now.
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (!entry.isIntersecting) {
          isSeen = false;
          moment = 0;
          table?.reset();
          clearTimeout(late);
        } else if (!isSeen && isInView(entry, 0.5)) {
          isSeen = true;
          if (!act && !calm.matches) late = window.setTimeout(showPicture, PATIENCE);
        }
        go();
      },
      { threshold: EVERY_BIT },
    );
    eyes.observe(place);

    const follow = (event: PointerEvent) => {
      // While it is in your hand it only does what the hand does.
      if (event.pointerType !== 'mouse' || 'held' in place.dataset) return;
      const box = around.getBoundingClientRect();
      mouse = { x: ((event.clientX - box.left) / box.width) * 2 - 1, y: (event.clientY / innerHeight) * 2 - 1 };
      go();
    };
    const rest = () => {
      mouse = { x: 0, y: 0 };
      go();
    };
    const less = () => {
      wanted = false;
      close();
      showPicture();
    };

    addEventListener('resize', go);
    around.addEventListener('pointermove', follow);
    around.addEventListener('pointerleave', rest);
    calm.addEventListener('change', less);
    return () => {
      wanted = false;
      near.disconnect();
      eyes.disconnect();
      clearTimeout(late);
      close();
      removeEventListener('resize', go);
      around.removeEventListener('pointermove', follow);
      around.removeEventListener('pointerleave', rest);
      calm.removeEventListener('change', less);
    };
  }, [name]);

  return stage;
}

/** Some people pay for every megabyte, and told their browser so. The recordings are not worth that. */
function savesData() {
  return !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
}
