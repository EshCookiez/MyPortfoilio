/**
 * The ribbon of the hero as a real 3D object, drawn with WebGL.
 *
 * Blender has worked out how the light falls on it and stored that with its shape (art/models/ribbon.py).
 * Only the reflections change when it turns, so those are worked out here, from the same three lamps.
 */
import { cross, type Lamp, makeProgram, minus, studio, unit, type Vector } from '../../lib/gl.ts';
import type { Turn } from '../../lib/turntable.ts';
import { data } from './ribbon-data.ts';

/** One row is a cut across the ribbon: its two edges, and the light at seven points between them, front and back. */
const ROWS = 131;
const ACROSS = [0, 1, 7, 13, 19, 25, 26].map((column) => column / 26);
const HALF_THICK = 0.01;

/** How far it turns at most, in radians: 8 degrees sideways, 5 up and down. */
const SIDEWAYS = 0.14;
const UPWARD = 0.087;

/** The camera and the picture, as in Blender. */
const DISTANCE = 9;
const HEIGHT = 0.011;
const ZOOM = 78 / 18;
const SHAPE = 1300 / 1127;

const LAMPS: Lamp[] = [
  [[-4, -5, 5], [0, 0, 0], 4, 300, [1, 1, 1]],
  [[4, -4, -1], [0, 0, 0], 5, 90, [0.584, 0.651, 1]],
  [[1, 5, 3], [0, 0, 0], 4, 220, [1, 1, 1]],
];
const SKY: Vector = [0.427, 0.423, 0.469];

export type Ribbon = {
  /**
   * Turns it toward a point: -1 is far left or up, 1 is far right or down, and 0 is the way it stands in the picture.
   * `turned` is how far someone has turned it by hand.
   */
  turn: (x: number, y: number, turned: Turn) => void;
  end: () => void;
};

/** Draws the ribbon on this canvas. Fails when the browser can't, and calls `lost` when it no longer can. */
export async function openRibbon(canvas: HTMLCanvasElement, lost: () => void): Promise<Ribbon> {
  const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('No fast WebGL here');
  const { points, corners } = build(Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0)).buffer);

  const program = await makeProgram(gl, PLACE, LIGHT);
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  let start = 0;
  for (const [name, size] of [['place', 3], ['normal', 3], ['light', 3], ['solid', 1]] as const) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 40, start * 4);
    start += size;
  }
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const eye = gl.getUniformLocation(program, 'eye');
  const view = gl.getUniformLocation(program, 'view');
  const tall = gl.getUniformLocation(program, 'tall');
  let now: [number, number, Turn] = [0, 0, { side: 0, up: 0 }];

  const turn = (x: number, y: number, turned: Turn) => {
    now = [x, y, turned];
    const side = -x * SIDEWAYS + turned.side;
    // Never past straight above or below. There it would turn over.
    const up = Math.max(-1.5, Math.min(1.5, HEIGHT + y * UPWARD + turned.up));
    const from: Vector = [Math.cos(up) * Math.sin(side), -Math.cos(up) * Math.cos(side), Math.sin(up)];
    const ahead = from.map((v) => -v) as Vector;
    const right = unit(cross(ahead, [0, 0, 1]));
    const above = cross(right, ahead);
    gl.uniform3fv(eye, from.map((v) => v * DISTANCE));
    gl.uniformMatrix3fv(view, false, [0, 1, 2].flatMap((i) => [right[i], above[i], ahead[i]] as Vector));
    gl.uniform1f(tall, canvas.height);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_SHORT, 0);
  };

  // Two dots for every pixel, also on plain screens, because that makes the edges smooth.
  const fit = () => {
    canvas.width = canvas.clientWidth * 2;
    canvas.height = canvas.clientHeight * 2;
    turn(...now);
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  // It can also happen during all of this, when nobody listens yet.
  if (gl.isContextLost()) throw new Error('The browser took the 3D away');
  canvas.addEventListener('webglcontextlost', lost);

  return {
    turn,
    end() {
      size.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/** Makes triangles out of the stored numbers: the front, the back and the two bright edges, one strip each. */
function build(bytes: ArrayBuffer) {
  const places = new Int16Array(bytes, 0, ROWS * 6);
  const solids = new Uint8Array(bytes, ROWS * 12, ROWS);
  const lights = new Uint8Array(bytes, ROWS * 13);

  const edge = (row: number, second: boolean) => {
    const first = Math.min(ROWS - 1, Math.max(0, row)) * 6 + (second ? 3 : 0);
    return [0, 1, 2].map((i) => ((places[first + i] ?? 0) / 32767) * 2.5) as Vector;
  };
  const on = (row: number, across: number) => mix(edge(row, false), edge(row, true), across);

  // How far across, and which side. The front and the edge at 1 run the other way round than the rest.
  const strips: { line: [across: number, side: 1 | -1][]; flip: boolean }[] = [
    { line: ACROSS.map((across) => [across, 1]), flip: false },
    { line: ACROSS.map((across) => [across, -1]), flip: true },
    { line: [[0, 1], [0, -1]], flip: true },
    { line: [[1, 1], [1, -1]], flip: false },
  ];

  const points: number[] = [];
  const corners: number[] = [];
  let light = 0;
  for (const { line, flip } of strips) {
    const first = points.length / 10;
    for (let row = 0; row < ROWS; row++) {
      const width = unit(minus(edge(row, true), edge(row, false)));
      const see = 1 - (solids[row] ?? 0) / 255;
      for (const [across, side] of line) {
        const face = unit(cross(minus(on(row + 1, across), on(row - 1, across)), width)).map((v) => v * side) as Vector;
        const outward = across === 0 ? -1 : across === 1 ? 1 : 0;
        points.push(
          ...on(row, across).map((v, i) => v + (face[i] ?? 0) * HALF_THICK),
          ...unit(face.map((v, i) => v + (width[i] ?? 0) * outward) as Vector),
          ...[0, 1, 2].map((i) => linear(lights[light + i] ?? 0) * 1.5),
          1 - see * see, // you look through two walls of glass
        );
        light += 3;
      }
    }
    for (let row = 0; row < ROWS - 1; row++) {
      for (let i = 0; i < line.length - 1; i++) {
        const [a, b] = [first + row * line.length + i, first + (row + 1) * line.length + i];
        corners.push(...(flip ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1]));
      }
    }
  }
  return { points: new Float32Array(points), corners: new Uint16Array(corners) };
}

const PLACE = `
attribute vec3 place, normal, light;
attribute float solid;
uniform vec3 eye;
uniform mat3 view;
varying vec3 at, facing, lit;
varying float glass;

void main() {
  at = place;
  facing = normal;
  lit = light;
  glass = solid;
  vec3 seen = view * (place - eye);
  gl_Position = vec4(seen.xy * vec2(${ZOOM}, ${ZOOM * SHAPE}), ((seen.z - 5.) / 4. - 1.) * seen.z, seen.z);
}`;

const LIGHT = `
precision highp float;
uniform vec3 eye;
uniform float tall;
varying vec3 at, facing, lit;
varying float glass;

${studio(LAMPS, SKY)}
void main() {
  vec3 toEye = normalize(eye - at), normal = normalize(facing);
  float angle = max(dot(normal, toEye), .02);
  vec3 ray = reflect(-toEye, normal), aside = normalize(cross(normal, toEye) + 1e-5);
  float coat = .5 * mirror(angle, .12), base = (1. - coat) * mirror(angle, .3);
  vec3 color = lit * (1. - coat - base) + coat * studio(ray, aside, angle, .029) + base * studio(ray, aside, angle, .18);
  color = clamp(color, 0., 1.);
  color = mix(color * 12.92, 1.055 * pow(max(color, .0031), vec3(1. / 2.4)) - .055, step(.0031308, color));
  float there = glass * (1. - smoothstep(.66, .96, 1. - gl_FragCoord.y / tall)); // it fades out at the bottom, as in the picture
  gl_FragColor = vec4(color * there, there);
}`;

function mix(a: Vector, b: Vector, share: number): Vector {
  return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
}

/** From the numbers of a picture to amounts of light. */
function linear(byte: number) {
  const v = byte / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
