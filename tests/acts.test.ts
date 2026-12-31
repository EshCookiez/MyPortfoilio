import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acts } from '../src/components/acts/acts.ts';
import { unpack } from '../src/components/acts/player.ts';

const FRAMES = 49;

for (const [name, act] of Object.entries(acts))
  test(`The page reads the recording of ${act.what} the way Blender wrote it`, async () => {
    const recording = await act.load();
    const { corners, moves, points } = unpack(recording);

    // Each part has triangles between its own corners, and uses all of them.
    let [first, triangle] = [0, 0];
    recording.corners.forEach((many, part) => {
      const own = corners.subarray(triangle * 3, (triangle + (recording.triangles[part] ?? 0)) * 3);
      assert.deepEqual([Math.min(...own), Math.max(...own), new Set(own).size], [first, first + many - 1, many], `${name}, part ${part}`);
      first += many;
      triangle += recording.triangles[part] ?? 0;
    });

    // At every moment, each part is turned and not stretched.
    const at = (row: number, frame: number) => (moves[row * FRAMES + frame] ?? 0) / 32767;
    recording.corners.forEach((_, part) => {
      for (let frame = 0; frame < FRAMES; frame++) {
        const long = Math.hypot(...[0, 1, 2, 3].map((i) => at(part * 7 + i, frame)));
        assert.ok(Math.abs(long - 1) < 0.001, `${name}, part ${part}, moment ${frame}: ${long}`);
      }
    });

    // The light at the end is a share of the brightest there is, and nothing else counts by then: all the other patterns are at 0.
    const [short, end] = [new Int16Array(points), [] as number[]];
    for (let i = 12; i < short.length; i += 14) end.push(short[i] ?? -1);
    assert.ok(Math.min(...end) >= 0 && Math.max(...end) <= 1000, `${name}: light from ${Math.min(...end)} to ${Math.max(...end)}`);
    const lights = recording.corners.length * 7 + 7;
    for (let row = lights; row < lights + recording.corners.length * 8; row++) assert.ok(Math.abs(at(row, FRAMES - 1)) < 0.001, `${name}, row ${row}`);
  });
