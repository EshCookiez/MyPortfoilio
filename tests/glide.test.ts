import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { glide, onFlight, progress, timeFor, whereTo } from '../src/lib/glide.ts';

/** A page without a browser: it can scroll, and it draws a frame when the test says so. */
let frames: ((now: number) => void)[] = [];
let hands = new EventTarget();
let calm = false;
const page = globalThis as unknown as { scrollY: number };

beforeEach(() => {
  frames = [];
  hands = new EventTarget();
  calm = false;
  Object.assign(globalThis, {
    scrollY: 0,
    innerHeight: 900,
    scrollTo: (_: number, y: number) => (page.scrollY = y),
    matchMedia: () => ({ matches: calm }),
    requestAnimationFrame: (step: (now: number) => void) => frames.push(step),
    cancelAnimationFrame: () => (frames = []),
    addEventListener: hands.addEventListener.bind(hands),
    KeyboardEvent: class extends Event {
      repeat = false;
    },
  });
});

/** The router jumps right after glide(). Then all code has run. */
async function jump(to: number) {
  glide();
  page.scrollY = to;
  await Promise.resolve();
}

/** Draws frames until nothing moves any more, and gives each place the page was at. */
function draw(until = Infinity) {
  const places: number[] = [];
  for (let now = 0; frames.length && now < until; now += 16) {
    frames.splice(0).forEach((step) => step(now));
    places.push(page.scrollY);
  }
  return places;
}

test('it goes back to where it was, moves without a step back, and ends exactly where the jump did', async () => {
  page.scrollY = 300;
  await jump(5300);
  assert.equal(page.scrollY, 300);
  const places = draw();
  assert.equal(places.at(-1), 5300);
  assert.ok(places.every((place, i) => i === 0 || place >= (places[i - 1] ?? 0)));
  // It lands softly: a hundred milliseconds before the end, there is almost nothing left.
  assert.ok(5300 - (places.at(-7) ?? 0) < 30, `${places.at(-7)}`);
});

test('a far place takes longer, but never long', () => {
  assert.ok(timeFor(500) < 650);
  assert.ok(timeFor(14_000) < 1500);
  assert.deepEqual([progress(0), progress(1)], [0, 1]);
});

test('while it flies, everyone knows, and the place it goes to counts', async () => {
  const told: boolean[] = [];
  const forget = onFlight((isFlying) => told.push(isFlying));
  await jump(4000);
  assert.deepEqual([told, whereTo()], [[true], 4000]);
  draw(500);
  assert.deepEqual([told, whereTo()], [[true], 4000]);
  draw();
  assert.deepEqual([told, whereTo()], [[true, false], 4000]);
  forget();
});

test('a short way is no flight', async () => {
  const told: boolean[] = [];
  const forget = onFlight((isFlying) => told.push(isFlying));
  await jump(200);
  assert.equal(draw().at(-1), 200);
  assert.deepEqual(told, []);
  forget();
});

for (const hand of ['wheel', 'pointerdown', 'keydown'])
  test(`it stops when you take over: ${hand}`, async () => {
    const told: boolean[] = [];
    const forget = onFlight((isFlying) => told.push(isFlying));
    await jump(4000);
    const at = draw(300).at(-1);
    hands.dispatchEvent(new Event(hand));
    draw();
    assert.deepEqual([page.scrollY, told, whereTo()], [at, [true, false], at]);
    forget();
  });

test('a key that is still down doesn’t stop it', async () => {
  await jump(4000);
  draw(300);
  hands.dispatchEvent(Object.assign(new KeyboardEvent('keydown'), { repeat: true }));
  assert.equal(draw().at(-1), 4000);
});

test('it lets go when something else moves the page', async () => {
  await jump(4000);
  draw(300);
  page.scrollY = 50;
  draw();
  assert.equal(page.scrollY, 50);
});

test('a second click on the way goes on from there', async () => {
  await jump(4000);
  const at = draw(300).at(-1) ?? 0;
  await jump(100);
  assert.equal(page.scrollY, at);
  const places = draw();
  assert.equal(places.at(-1), 100);
  assert.ok(places.every((place) => place <= at));
});

test('for people who asked for less motion, it stays a jump', async () => {
  calm = true;
  await jump(4000);
  assert.deepEqual([page.scrollY, frames.length], [4000, 0]);
});
