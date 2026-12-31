/** How far something is turned, in radians: around, and up, so that you see it from above. */
export type Turn = { side: number; up: number };

export type Turntable = {
  /** How far it is turned right now. */
  turn: () => Turn;
  /** Moves it on by this many milliseconds. False when it has come to rest. */
  step: (passed: number) => boolean;
  /** Turns it back to its front. */
  home: () => void;
  /** Puts it back at once. */
  reset: () => void;
  end: () => void;
};

type Options = {
  /** How far down you can look at it, in radians. Something that stands on a floor is never seen from below. */
  lowest?: number;
  /** It turns back to its front when you let go. */
  comesBack?: boolean;
};

const FRONT: Turn = { side: 0, up: 0 };
const ROUND = 2 * Math.PI;
/** How far it turns for each pixel of a drag. A hand's width on the desk is half a round. */
const PER_PIXEL = 0.008;
/** It has some weight: when you let go it turns on, and gets slower. In milliseconds. */
const GLIDE = 280;
/** What an arrow key turns it by. */
const PUSH = Math.PI / 6;
const HIGHEST = 1.1;
/** A press that moves less than this is a click. A finger is not as steady as a mouse. In pixels. */
const STEADY = { mouse: 3, finger: 8 };
/** It stood still in your hand this long, in milliseconds. Then it doesn't turn on. */
const PAUSE = 80;

/**
 * Lets people turn what stands in this place, as if it stood on a turntable: with the mouse, with a finger, and with the arrow
 * keys while something in the place has the focus. A click sends it around once. A finger that moves up or down still scrolls
 * the page (`touch-action` in acts.css).
 *
 * This only keeps count of how far it is turned. `wake` is called when there is something new to draw.
 */
export function turntable(place: HTMLElement, wake: () => void, { lowest = -0.2, comesBack = false }: Options = {}): Turntable {
  let now = FRONT;
  /** Where it comes to rest, and how fast it moves, in radians for each millisecond. */
  let aim = FRONT;
  let speed = FRONT;
  /** What holds it, and where that was last. */
  let hold: { id: number; x: number; y: number; time: number; isTurning: boolean } | undefined;
  let wasDragged = false;

  const upright = (up: number) => Math.min(HIGHEST, Math.max(lowest, up));

  const take = (event: PointerEvent) => {
    if (hold || event.button || !event.isPrimary) return;
    wasDragged = false;
    hold = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, isTurning: false };
    place.setPointerCapture(event.pointerId);
    // It stops in your hand.
    [aim, speed] = [now, FRONT];
  };

  const drag = (event: PointerEvent) => {
    if (event.pointerId !== hold?.id) return;
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const moved = { x: x - hold.x, y: y - hold.y };
    if (!hold.isTurning) {
      const isMouse = event.pointerType === 'mouse';
      if (Math.hypot(moved.x, moved.y) < (isMouse ? STEADY.mouse : STEADY.finger)) return;
      // A finger that goes up or down wants to scroll.
      if (!isMouse && Math.abs(moved.y) > Math.abs(moved.x)) return drop();
      hold = { ...hold, x, y, time, isTurning: true };
      wasDragged = true;
      place.dataset.held = '';
      knowsHow();
      return;
    }
    const passed = Math.max(1, time - hold.time);
    const by = { side: -moved.x * PER_PIXEL, up: moved.y * PER_PIXEL };
    // The speed of the last moments, not only of the very last one, which can be anything
    const share = 1 - Math.exp(-passed / 40);
    speed = each((way) => speed[way] + (by[way] / passed - speed[way]) * share);
    aim = now = { side: now.side + by.side, up: upright(now.up + by.up) };
    hold = { ...hold, x, y, time };
    wake();
  };

  const drop = () => {
    hold = undefined;
    delete place.dataset.held;
  };

  const letGo = (event: PointerEvent) => {
    if (event.pointerId !== hold?.id) return;
    if (event.timeStamp - hold.time > PAUSE) speed = FRONT;
    drop();
    aim = { side: now.side + speed.side * GLIDE, up: upright(now.up + speed.up * GLIDE) };
    if (comesBack) aim = front(aim.side);
    wake();
  };

  const push = (by: number) => {
    aim = { ...aim, side: aim.side + by };
    knowsHow();
    wake();
  };

  const click = () => {
    if (!wasDragged) push(-ROUND);
    wasDragged = false;
  };

  const press = (event: KeyboardEvent) => {
    wasDragged = false;
    if (event.key === 'ArrowLeft') push(PUSH);
    if (event.key === 'ArrowRight') push(-PUSH);
  };

  /** In Safari, a drag that leaves the place would select the words it passes. */
  const selectNothing = (event: Event) => event.preventDefault();

  place.addEventListener('pointerdown', take);
  place.addEventListener('pointermove', drag);
  place.addEventListener('pointerup', letGo);
  place.addEventListener('pointercancel', letGo);
  place.addEventListener('click', click);
  place.addEventListener('keydown', press);
  place.addEventListener('selectstart', selectNothing);

  return {
    turn: () => now,
    step(passed) {
      if (hold) return false;
      // A spring that doesn't bounce. It starts with the speed of your hand.
      const fade = Math.exp(-passed / GLIDE);
      const pull = each((way) => (speed[way] + (now[way] - aim[way]) / GLIDE) * passed);
      now = each((way) => aim[way] + (now[way] - aim[way] + pull[way]) * fade);
      speed = each((way) => (speed[way] - pull[way] / GLIDE) * fade);
      if (Math.abs(now.side - aim.side) + Math.abs(now.up - aim.up) > 0.0005) return true;
      // Whole rounds don't count.
      aim = now = { side: aim.side - front(aim.side).side, up: aim.up };
      speed = FRONT;
      return false;
    },
    home() {
      if (hold) return;
      aim = front(now.side);
      wake();
    },
    reset() {
      drop();
      now = aim = speed = FRONT;
    },
    end() {
      drop();
      place.removeEventListener('pointerdown', take);
      place.removeEventListener('pointermove', drag);
      place.removeEventListener('pointerup', letGo);
      place.removeEventListener('pointercancel', letGo);
      place.removeEventListener('click', click);
      place.removeEventListener('keydown', press);
      place.removeEventListener('selectstart', selectNothing);
    },
  };
}

/** The same sum for both ways to turn. */
function each(sum: (way: keyof Turn) => number): Turn {
  return { side: sum('side'), up: sum('up') };
}

/** The front that is nearest to this side. */
function front(side: number): Turn {
  return { side: Math.round(side / ROUND) * ROUND, up: 0 };
}

/** Whoever has turned one of them needs no more hints. */
function knowsHow() {
  document.documentElement.dataset.turns = '';
}
