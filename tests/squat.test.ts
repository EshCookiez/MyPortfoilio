import assert from 'node:assert/strict';
import { test } from 'node:test';
import { look, type Squat } from '../src/lib/squat.ts';

const standing: Squat = { down: false, count: 0, note: '' };

/** Each step is [angle at the knee, time in milliseconds]. */
function watch(steps: [number, number][], from = standing) {
  return steps.reduce((squat, [angle, time]) => look(squat, angle, time), from);
}

test('a good squat counts', () => {
  assert.equal(watch([[170, 0], [95, 500], [80, 900], [150, 1500]]).count, 1);
});

test('going down alone does not count', () => {
  assert.deepEqual(watch([[170, 0], [80, 500]]), { down: true, since: 500, count: 0, note: 'Down.' });
});

test('halfway up does not count, and does not count twice', () => {
  assert.equal(watch([[80, 0], [139, 1000], [90, 1200], [139, 1500]]).count, 0);
  assert.equal(watch([[80, 0], [139, 1000], [90, 1200], [150, 1500]]).count, 1);
});

test('a shallow squat never starts', () => {
  assert.equal(watch([[170, 0], [101, 800], [170, 1600]]).count, 0);
});

test('only 0.7 to 3 seconds counts', () => {
  const lasting = (time: number) => watch([[80, 0], [150, time]]);
  assert.deepEqual([699, 700, 3000, 3001].map((time) => lasting(time).count), [0, 1, 1, 0]);
  assert.match(lasting(699).note, /Too fast/);
  assert.match(lasting(3001).note, /Too slow/);
});

test('squats add up', () => {
  assert.equal(watch([[80, 0], [150, 1000], [80, 2000], [150, 3500]]).count, 2);
});

test('a figure that starts low is timed from its first move', () => {
  assert.equal(watch([[90, 60_000], [150, 61_000]], { ...standing, down: true }).count, 1);
});
