import { useEffect, type RefObject } from 'react';
import { lessMotion } from '../../lib/motion.ts';
import { turntable } from '../../lib/turntable.ts';
import type { Ribbon } from './ribbon.ts';

/** The portrait and the ribbon move this many pixels at most, each its own way. */
const REACH = 8;
/** How fast they follow, in milliseconds. After about 600 they stand still again. */
const FOLLOW = 130;

/**
 * Gives the hero depth: while a mouse moves over it, the portrait and the ribbon drift apart, and the ribbon turns.
 * You can also take the ribbon and turn it around the portrait. When you let go, it swings back.
 * The live ribbon loads when the mouse or a finger first shows up. Until then, and wherever it can't be drawn, its picture is there.
 */
export function useDepth(hero: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = hero.current;
    const frame = section?.querySelector<HTMLElement>('.ribbon');
    const portrait = section?.querySelector<HTMLElement>('.portrait');
    const reach = section?.querySelector<HTMLElement>('.reach');
    if (!section || !frame || !portrait || !reach) return;

    const calm = lessMotion();
    let aim = { x: 0, y: 0 };
    let now = { x: 0, y: 0 };
    let next = 0;
    let last = 0;
    let asked = false;
    let gone = false;
    let ribbon: Ribbon | undefined;

    const show = () => {
      frame.style.translate = `${now.x * REACH}px ${now.y * REACH}px`;
      portrait.style.translate = `${now.x * -REACH}px`;
      ribbon?.turn(now.x, now.y, table.turn());
    };

    const step = (time: number) => {
      const isTurning = table.step(time - last);
      const share = 1 - Math.exp((last - time) / FOLLOW);
      last = time;
      const left = { x: aim.x - now.x, y: aim.y - now.y };
      const there = Math.hypot(left.x, left.y) < 0.004;
      now = there ? aim : { x: now.x + left.x * share, y: now.y + left.y * share };
      show();
      next = there && !isTurning ? 0 : requestAnimationFrame(step);
    };

    const wake = () => {
      if (next) return;
      last = performance.now();
      next = requestAnimationFrame(step);
    };
    const go = (x: number, y: number) => {
      aim = { x, y };
      wake();
    };
    const table = turntable(reach, wake, { lowest: -0.8, comesBack: true });

    const open = async () => {
      asked = true;
      const canvas = document.createElement('canvas');
      canvas.ariaHidden = 'true';
      const close = () => {
        ribbon?.end();
        ribbon = undefined;
        delete frame.dataset.live;
        canvas.remove();
      };
      frame.append(canvas);
      try {
        const { openRibbon } = await import('./ribbon.ts');
        const opened = await openRibbon(canvas, close);
        if (gone) return opened.end();
        ribbon = opened;
        ribbon.turn(now.x, now.y, table.turn());
        frame.dataset.live = '';
      } catch {
        close(); // the picture is still there
      }
    };

    const follow = (event: PointerEvent) => {
      if (calm.matches) return;
      if (!asked && (event.pointerType === 'mouse' || event.target === reach)) void open();
      if (event.pointerType !== 'mouse' || 'held' in reach.dataset) return;
      const box = section.getBoundingClientRect();
      go(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
    };
    const rest = () => go(0, 0);
    // Someone asks for less motion while it is turned: then it doesn't turn back, it is back.
    const stop = () => {
      cancelAnimationFrame(next);
      next = 0;
      aim = now = { x: 0, y: 0 };
      table.reset();
      show();
    };

    section.addEventListener('pointerdown', follow);
    section.addEventListener('pointermove', follow);
    section.addEventListener('pointerleave', rest);
    calm.addEventListener('change', stop);
    return () => {
      gone = true;
      cancelAnimationFrame(next);
      ribbon?.end();
      table.end();
      section.removeEventListener('pointerdown', follow);
      section.removeEventListener('pointermove', follow);
      section.removeEventListener('pointerleave', rest);
      calm.removeEventListener('change', stop);
    };
  }, [hero]);
}
