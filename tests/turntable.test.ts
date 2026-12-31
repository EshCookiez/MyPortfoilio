import assert from 'node:assert/strict';
import { test } from 'node:test';
import { turntable } from '../src/lib/turntable.ts';

/** A place to drag in, without a browser. */
function place() {
  const it = Object.assign(new EventTarget(), { dataset: {} as Record<string, string>, setPointerCapture() {} });
  Object.assign(globalThis, { document: { documentElement: { dataset: {} } } });
  const point = (type: string, clientX: number, clientY: number, timeStamp: number, pointerType = 'mouse') =>
    it.dispatchEvent(Object.defineProperties(new Event(type), Object.fromEntries(
      Object.entries({ pointerId: 1, isPrimary: true, button: 0, pointerType, clientX, clientY, timeStamp }).map(([name, value]) => [name, { value }]),
    )));
  /** From the middle, in ten steps of 16 milliseconds. */
  const drag = (right: number, down: number, pointerType = 'mouse') => {
    point('pointerdown', 0, 0, 0, pointerType);
    for (let i = 1; i <= 10; i++) point('pointermove', (right * i) / 10, (down * i) / 10, i * 16, pointerType);
  };
  return { it, element: it as unknown as HTMLElement, point, drag };
}

/** Lets it come to rest, and gives the time that took. */
function rest(table: ReturnType<typeof turntable>) {
  for (let time = 16; time < 10_000; time += 16) if (!table.step(16)) return time;
  assert.fail('It never comes to rest');
}

const wake = () => {};

test('it follows the hand, and stays when the hand stood still', () => {
  const { element, point, drag, it } = place();
  const table = turntable(element, wake);
  drag(200, 0);
  const held = table.turn().side;
  assert.ok(held < -1.2 && held > -1.6, `${held}`);
  assert.equal('held' in it.dataset, true);
  point('pointerup', 200, 0, 1000);
  assert.equal('held' in it.dataset, false);
  rest(table);
  assert.ok(Math.abs(table.turn().side - held) < 0.001);
});

test('let go on the way, it turns on, gets slower and never turns back', () => {
  const { element, point, drag } = place();
  const table = turntable(element, wake);
  drag(100, 0);
  let last = table.turn().side;
  const held = last;
  point('pointerup', 100, 0, 170);
  while (table.step(16)) {
    assert.ok(table.turn().side <= last + 1e-9);
    last = table.turn().side;
  }
  assert.ok(last < held - 0.5, `${held}, then ${last}`);
});

test('you never see it from below, and never upside down', () => {
  const { element, drag } = place();
  const table = turntable(element, wake);
  drag(0, -2000);
  assert.equal(table.turn().up, -0.2);
  const other = place();
  const second = turntable(other.element, wake);
  other.drag(0, 2000);
  assert.equal(second.turn().up, 1.1);
});

test('a click sends it around once, and it ends where it was', () => {
  const { element, it, point } = place();
  const table = turntable(element, wake);
  point('pointerdown', 0, 0, 0);
  point('pointermove', 1, 1, 16);
  point('pointerup', 1, 1, 80);
  it.dispatchEvent(new Event('click'));
  let farthest = 0;
  while (table.step(16)) farthest = Math.min(farthest, table.turn().side);
  assert.ok(farthest < -6.2, `${farthest}`);
  assert.deepEqual(table.turn(), { side: 0, up: 0 });
});

test('the click that ends a drag does nothing', () => {
  const { element, it, point, drag } = place();
  const table = turntable(element, wake);
  drag(100, 0);
  point('pointerup', 100, 0, 1000);
  rest(table);
  const there = table.turn().side;
  it.dispatchEvent(new Event('click'));
  rest(table);
  assert.equal(table.turn().side, there);
});

test('a finger that goes down scrolls the page, one that goes sideways turns', () => {
  const { element, drag, it } = place();
  const table = turntable(element, wake);
  drag(10, 200, 'touch');
  assert.deepEqual([table.turn(), 'held' in it.dataset], [{ side: 0, up: 0 }, false]);
  const other = place();
  const second = turntable(other.element, wake);
  other.drag(200, 10, 'touch');
  assert.ok(second.turn().side < -1);
});

test('one that comes back ends at its nearest front', () => {
  const { element, point, drag } = place();
  const table = turntable(element, wake, { comesBack: true });
  drag(500, 0); // more than half a round
  point('pointerup', 500, 0, 1000);
  // On to the end of the round, and not all the way back: whole rounds are taken off at rest, so look before that.
  let last = table.turn().side;
  for (let time = 0; time < 10_000 && table.step(16); time += 16) last = table.turn().side;
  assert.ok(Math.abs(last + 2 * Math.PI) < 0.01, `${last}`);
  assert.deepEqual(table.turn(), { side: 0, up: 0 });
});
