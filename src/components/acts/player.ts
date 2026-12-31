/**
 * Plays an object that opens, drawn with WebGL.
 *
 * Blender has recorded each one (art/models/acts.py): its shape, how its parts and the camera move, and how the light
 * falls on it at every moment. The light on each part is stored as a few patterns, and only how much of each there is changes.
 * What is left to do here is to mix the patterns, to draw the grain of the stone, and to add what the glass mirrors.
 */
import { cross, type Lamp, makeProgram, minus, studio, unit, type Vector, words } from '../../lib/gl.ts';
import type { Turn } from '../../lib/turntable.ts';

/** What Blender writes. */
export type Recording = {
  /** For each part, how many corners and triangles it has. */
  corners: number[];
  triangles: number[];
  /** The farthest corner, in meters. Places are stored as a share of it. */
  reach: number;
  /** Width by height: of the picture that the camera was set up for, and of the narrowest place that still shows everything at this size. */
  shape: number;
  narrow: number;
  /** The floor that gets a shadow: left, front, right, back. */
  floor: number[];
  /** The patterns on the floor, one below the other. */
  shadows: string;
  data: string;
};

/** A picture on the screen. The first is there from the start. Each next one pushes the one before it away, between two moments. */
type Showing = { picture: TexImageSource; from?: number; to?: number };

export type Act = {
  /** Draws a moment from 0 to 1, seen from a little further to the side or from above, in radians. `turn` is how far someone has turned it. */
  draw: (moment: number, side: number, up: number, turn?: Turn) => void;
  /** Puts another picture in the place of one of the showings. */
  replace: (showing: number, picture: TexImageSource) => void;
  end: () => void;
};

/** Where a part is: how it is turned, as the three columns of a matrix, and how far it has moved. */
type Pose = { turned: number[]; moved: Vector };

const FRAMES = 49;
/** How many patterns of light there are on each part, and of shadow on the floor. */
const LIT = 8;
const SHADED = 6;
const STEP = 0.012;
const FINE = 0.001;
const BRIGHTEST = 1.6;
const FRONT: Turn = { side: 0, up: 0 };
/** How much of its place an object fills at most, when someone turns it. */
const ROOM = 0.94;

const LAMPS: Lamp[] = [
  [[-5.5, -3.2, 6.5], [0, 0, 0.6], 2.6, 760, [1, 1, 1]],
  [[6, -4, 3], [0, 0, 0.8], 5, 46, [1, 1, 1]],
  [[1, 6, 5], [0, 0, 1], 4, 170, [1, 1, 1]],
];

/**
 * Sets up an act on the canvas of `gl`. Fails when the browser can't draw it, and calls `lost` when it no longer can.
 * The object stays within the element around the canvas. The canvas itself can be wider, so that the shadow has room.
 */
export async function openAct(gl: WebGL2RenderingContext, recording: Recording, showings: Showing[], lost: () => void): Promise<Act> {
  const canvas = gl.canvas as HTMLCanvasElement;
  const [shadows, program, ground] = await Promise.all([picture(recording.shadows), makeProgram(gl, PLACE, LIGHT), makeProgram(gl, FLOOR, SHADOW)]);

  // One step at a time, with a pause after each, so that the page can scroll in between
  const { points, corners, moves, rows } = unpack(recording);
  await pause();
  const object = gl.createVertexArray();
  gl.bindVertexArray(object);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  for (const [name, size, type, start] of [
    ['place', 3, gl.SHORT, 0], ['on', 2, gl.SHORT, 6], ['kind', 1, gl.SHORT, 10], ['look', 3, gl.BYTE, 12],
    ['lightA', 4, gl.BYTE, 16], ['lightB', 4, gl.BYTE, 20], ['end', 1, gl.SHORT, 24],
  ] as const) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, size, type, false, BYTES, start);
  }
  const floor = gl.createVertexArray();

  const soft = gl.getExtension('EXT_texture_filter_anisotropic');
  const texture = (source: TexImageSource | null, small: boolean, wrap: number) => {
    const it = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, it);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, DARK);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (small) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (soft) gl.texParameterf(gl.TEXTURE_2D, soft.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return it;
  };
  const stone = await grain(gl);
  await pause();
  const patterns = texture(shadows, false, gl.CLAMP_TO_EDGE);
  const screens = (showings.length ? showings : [{ picture: null }]).map((one) => texture(one.picture, true, gl.CLAMP_TO_EDGE));

  await pause();

  const find = (from: WebGLProgram) => (name: string) => gl.getUniformLocation(from, name);
  const [is, under] = [find(program), find(ground)];
  const at = { eye: is('eye'), view: is('view'), zoom: is('zoom'), turned: is('turned'), moved: is('moved'), amount: is('amount'), share: is('share') };
  const below = { eye: under('eye'), view: under('view'), zoom: under('zoom'), amount: under('amount'), size: under('size') };
  gl.useProgram(program);
  gl.uniform1f(is('reach'), recording.reach / 4095);
  ['before', 'after', 'grain'].forEach((name, i) => gl.uniform1i(is(name), i));
  gl.useProgram(ground);
  gl.uniform4fv(under('area'), recording.floor);
  gl.uniform1i(under('patterns'), 2);

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.CULL_FACE);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const now = new Float32Array(rows);
  const parts = recording.corners.length;
  let last: [number, number, number, Turn] = [0, 0, 0, FRONT];
  let size = 1; // of the object, in its place
  let room = 1; // from side to side: the share of the canvas that is its place

  /** Reads where everything is at this moment, between two of the recorded ones. */
  const goTo = (moment: number) => {
    const frame = Math.min(1, Math.max(0, moment)) * (FRAMES - 1);
    const first = Math.min(FRAMES - 2, Math.floor(frame));
    const share = frame - first;
    for (let i = 0; i < rows; i++) now[i] = ((moves[i * FRAMES + first] ?? 0) * (1 - share) + (moves[i * FRAMES + first + 1] ?? 0) * share) / 32767;
    return recording.corners.map((_, part): Pose => {
      const p = part * 7;
      return { turned: turned(get(p), get(p + 1), get(p + 2), get(p + 3)), moved: [get(p + 4) * 8, get(p + 5) * 8, get(p + 6) * 8] };
    });
  };
  const get = (i: number) => now[i] ?? 0;

  const draw = (moment: number, side: number, up: number, turn = FRONT) => {
    last = [moment, side, up, turn];
    const poses = goTo(moment);
    const camera = parts * 7;
    const target: Vector = [get(camera + 3) * 16, get(camera + 4) * 16, get(camera + 5) * 16];
    const from = minus([get(camera) * 16, get(camera + 1) * 16, get(camera + 2) * 16], target);
    const away = Math.hypot(...from);
    const front = Math.atan2(from[0], -from[1]) + side;
    const height = Math.min(1.5, Math.max(0.03, Math.asin(from[2] / away) + up + turn.up));
    // It turns around its own middle, as on a turntable: the camera and what it looks at go around that together.
    const [fromMiddle, beyond] = [target[0] - middle[0], target[1] - middle[1]];
    const [cos, sin] = [Math.cos(turn.side), Math.sin(turn.side)];
    target[0] = middle[0] + fromMiddle * cos - beyond * sin;
    target[1] = middle[1] + fromMiddle * sin + beyond * cos;
    const around = front + turn.side;
    const eye: Vector = [target[0] + away * Math.cos(height) * Math.sin(around), target[1] - away * Math.cos(height) * Math.cos(around), target[2] + away * Math.sin(height)];
    const ahead = unit(minus(target, eye));
    const right = unit(cross(ahead, [0, 0, 1]));
    const above = cross(right, ahead);
    const view = [0, 1, 2].flatMap((i) => [right[i], above[i], ahead[i]] as Vector);
    const wide = canvas.width / canvas.height;
    let tall = ((get(camera + 6) * 128) / 18) * recording.shape * size;
    const isTurned = 1 - Math.exp(-8 * (2 - cos - Math.cos(turn.up)));
    if (isTurned > 0.001) {
      // From some sides it takes more room than from the front. Then it stands a little farther back, and from every side the same.
      const [across, high] = reachOf(poses, away, height, target[2], [fromMiddle * Math.cos(front) + beyond * Math.sin(front), beyond * Math.cos(front) - fromMiddle * Math.sin(front)]);
      tall *= 1 - (1 - Math.min(1, (ROOM * room * wide) / (across * tall), ROOM / (high * tall))) * isTurned;
    }
    const zoom = [tall / wide, tall];
    const lights = now.subarray(camera + 7);

    // What is on the screen: one picture, or on its way from one to the next
    let shown = 0;
    while (shown + 1 < showings.length && moment >= (showings[shown + 1]?.to ?? 1)) shown++;
    const { from: comes = 1, to: there = 1 } = showings[shown + 1] ?? {};
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, screens[shown] ?? null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, screens[shown + 1] ?? screens[shown] ?? null);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, stone);
    gl.uniform3fv(at.eye, eye);
    gl.uniformMatrix3fv(at.view, false, view);
    gl.uniform2fv(at.zoom, zoom);
    gl.uniform1f(at.share, moment > comes ? (moment - comes) / (there - comes) : 0);
    gl.bindVertexArray(object);
    let start = 0;
    poses.forEach((pose, part) => {
      gl.uniformMatrix3fv(at.turned, false, pose.turned);
      gl.uniform3fv(at.moved, pose.moved);
      gl.uniform4fv(at.amount, lights.subarray(part * LIT, (part + 1) * LIT));
      const count = (recording.triangles[part] ?? 0) * 3;
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, start * 2);
      start += count;
    });

    gl.enable(gl.BLEND);
    gl.useProgram(ground);
    gl.bindTexture(gl.TEXTURE_2D, patterns);
    gl.uniform3fv(below.eye, eye);
    gl.uniformMatrix3fv(below.view, false, view);
    gl.uniform2fv(below.zoom, zoom);
    gl.uniform1fv(below.amount, lights.subarray(parts * LIT));
    gl.uniform2f(below.size, canvas.width, canvas.height);
    gl.bindVertexArray(floor);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /** Calls `each` with the place of every corner in the room. */
  const spots = new Int16Array(points);
  const visit = (poses: Pose[], each: (x: number, y: number, z: number) => void) => {
    let i = 0;
    poses.forEach(({ turned: [ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0, cx = 0, cy = 0, cz = 0], moved: [dx, dy, dz] }, part) => {
      for (const end = i + ((recording.corners[part] ?? 0) * BYTES) / 2; i < end; i += BYTES / 2) {
        const [x, y, z] = [((spots[i] ?? 0) * recording.reach) / 4095, ((spots[i + 1] ?? 0) * recording.reach) / 4095, ((spots[i + 2] ?? 0) * recording.reach) / 4095];
        each(ax * x + bx * y + cx * z + dx, ay * x + by * y + cy * z + dy, az * x + bz * y + cz * z + dz);
      }
    });
  };

  /**
   * How far the object reaches to the sides, and up or down, for a zoom of 1: the farthest it gets while it turns around once.
   * `off` is where the camera looks, seen from the middle of the object: to the right, and farther away.
   */
  const reachOf = (poses: Pose[], away: number, height: number, level: number, off: [number, number]) => {
    const [cos, sin] = [Math.cos(height), Math.sin(height)];
    let [across, high] = [0, 0];
    visit(poses, (x, y, z) => {
      const r = Math.hypot(x - middle[0], y - middle[1]);
      const up = z - level;
      const far = away - off[1] * cos - up * sin;
      const [near, behind] = [far - r * cos, far + r * cos];
      across = Math.max(across, r / Math.sqrt(near * behind) + Math.abs(off[0]) / near);
      high = Math.max(high, Math.abs((up * cos - (r + off[1]) * sin) / near), Math.abs((up * cos + (r - off[1]) * sin) / behind));
    });
    return [across, high] as const;
  };

  // The middle of the open object, seen from above
  const ends = [Infinity, -Infinity, Infinity, -Infinity] as [number, number, number, number];
  visit(goTo(1), (x, y) => {
    ends[0] = Math.min(ends[0], x);
    ends[1] = Math.max(ends[1], x);
    ends[2] = Math.min(ends[2], y);
    ends[3] = Math.max(ends[3], y);
  });
  const middle = [(ends[0] + ends[1]) / 2, (ends[2] + ends[3]) / 2] as const;

  const fit = () => {
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    const place = canvas.parentElement;
    if (!width || !height || !place) return;
    size = Math.min(1, place.clientWidth / height / recording.narrow);
    room = Math.min(1, place.clientWidth / width);
    // At least one and a half dots for every pixel, because that makes the pictures on the screens easier to read.
    const sharp = Math.min(2, Math.max(1.5, devicePixelRatio), Math.sqrt(3.2e6 / (width * height)));
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    draw(...last);
  };
  fit();
  const resized = new ResizeObserver(fit);
  resized.observe(canvas);
  // It can also happen during all of this, when nobody listens yet.
  if (gl.isContextLost()) throw new Error('The browser took the 3D away');
  canvas.addEventListener('webglcontextlost', lost);

  return {
    draw,
    replace(showing, picture) {
      gl.bindTexture(gl.TEXTURE_2D, screens[showing] ?? null);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      draw(...last);
    },
    end() {
      resized.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/** Bytes for each corner: its place, its place on the screen and its kind in two bytes each, its direction, and the light. */
const BYTES = 28;

/** Puts together again what `write` in acts.py has packed. */
export function unpack(recording: Recording) {
  const bytes = read(recording.data);
  const many = recording.corners.reduce((a, b) => a + b);
  const triangles = recording.triangles.reduce((a, b) => a + b);
  const rows = recording.corners.length * (7 + LIT) + 7 + SHADED;
  let from = 0;

  // Numbers in two bytes each, first all low ones and then all high ones
  const halves = (all: number) => {
    const out = new Int16Array(all);
    for (let i = 0; i < all; i++) out[i] = ((bytes[from + i] ?? 0) & 255) + (bytes[from + all + i] ?? 0) * 256;
    from += all * 2;
    return out;
  };
  // Rows of them, each number stored as the change from the one before
  const steps = (howMany: number, each: number) => {
    const out = halves(howMany * each);
    for (let i = 1; i < out.length; i++) if (i % each) out[i] = (out[i] ?? 0) + (out[i - 1] ?? 0);
    return out;
  };
  const places = steps(3, many);
  // Each corner of a triangle counts back from the newest one so far. 0 is a new one.
  let newest = 0;
  const corners = Uint16Array.from(halves(triangles * 3), (back) => (back ? newest - back : newest++));
  const moves = steps(rows, FRAMES);
  const on = steps(2, many);
  const end = steps(1, many);

  const points = new ArrayBuffer(many * BYTES);
  const [short, byte] = [new Int16Array(points), new Int8Array(points)];
  for (let i = 0; i < many; i++) {
    const at = (i * BYTES) / 2;
    for (let k = 0; k < 3; k++) short[at + k] = places[k * many + i] ?? 0;
    for (let k = 0; k < 2; k++) short[at + 3 + k] = on[k * many + i] ?? 0;
    for (let k = 0; k < 3; k++) byte[i * BYTES + 12 + k] = bytes[from + k * many + i] ?? 0;
    short[at + 5] = bytes[from + 3 * many + i] ?? 0;
    short[at + 12] = end[i] ?? 0;
    for (let k = 0; k < LIT; k++) byte[i * BYTES + 16 + k] = bytes[from + (4 + k) * many + i] ?? 0;
  }
  return { points, corners, moves, rows };
}

/** The other way round than `letters` in acts.py. */
function read(text: string) {
  const out = new Int8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);
    if (code > 160) code -= 34;
    if (code > 96) code--;
    if (code > 92) code--;
    code -= 35;
    out[i] = code & 1 ? -(code + 1) / 2 : code / 2;
  }
  return out;
}

async function picture(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

/** From a turn as Blender writes it to the three columns of a matrix. */
function turned(w: number, x: number, y: number, z: number) {
  const s = 2 / (w * w + x * x + y * y + z * z);
  return [
    1 - s * (y * y + z * z), s * (x * y + w * z), s * (x * z - w * y),
    s * (x * y - w * z), 1 - s * (x * x + z * z), s * (y * z + w * x),
    s * (x * z + w * y), s * (y * z - w * x), 1 - s * (x * x + y * y),
  ];
}

/** Lets the browser do what is waiting: scroll, draw, answer a tap. */
function pause() {
  return new Promise((go) => setTimeout(go));
}

const DUST = 256;
let dust: Promise<Uint8Array> | undefined;

/** Soft noise that repeats without a seam (Perlin, 2002). Every object is made of the same stone, so it is made once. */
async function noise() {
  const sum = new Float32Array(DUST * DUST);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let cells = 8, weight = 0.5; cells <= 128; cells *= 2, weight /= 2) {
    const angles = Array.from({ length: cells * cells }, () => random() * 2 * Math.PI);
    const [slopeX, slopeY] = [Float32Array.from(angles, Math.cos), Float32Array.from(angles, Math.sin)];
    const slope = (i: number, x: number, y: number) => (slopeX[i] ?? 0) * x + (slopeY[i] ?? 0) * y;
    // Where each dot is between two lines of the grid: how far from the first, and its share of the second
    const place = Float32Array.from({ length: DUST }, (_, i) => (((i + 0.5) / DUST) * cells) % 1);
    const share = place.map((x) => x * x * x * (x * (6 * x - 15) + 10));
    const each = DUST / cells;
    for (let y = 0; y < DUST; y++) {
      const row = Math.floor(y / each);
      const [above, below] = [row * cells, ((row + 1) % cells) * cells];
      const [down, f] = [place[y] ?? 0, share[y] ?? 0];
      for (let x = 0; x < DUST; x++) {
        const left = Math.floor(x / each);
        const right = (left + 1) % cells;
        const [over, e] = [place[x] ?? 0, share[x] ?? 0];
        const top = slope(above + left, over, down) * (1 - e) + slope(above + right, over - 1, down) * e;
        const low = slope(below + left, over, down - 1) * (1 - e) + slope(below + right, over - 1, down - 1) * e;
        sum[y * DUST + x] = (sum[y * DUST + x] ?? 0) + (top * (1 - f) + low * f) * weight;
      }
    }
    await pause();
  }
  return Uint8Array.from(sum, (value) => Math.min(255, Math.max(0, (0.5 + value) * 255)));
}

/** The grain of the stone, for this canvas. */
async function grain(gl: WebGL2RenderingContext) {
  dust ??= noise();
  const dots = await dust;
  const it = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, it);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, DUST, DUST, 0, gl.RED, gl.UNSIGNED_BYTE, dots);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return it;
}

/** For an object without a screen. */
const DARK = new Uint8Array([0, 0, 0, 255]);

const CAMERA = `
uniform vec3 eye;
uniform mat3 view;
uniform vec2 zoom;

vec4 seen(vec3 place) {
  vec3 p = view * (place - eye);
  return vec4(p.xy * zoom, (p.z * 24. - 160.) / 16., p.z); // from 4 to 20 meters away
}`;

const PLACE = `#version 300 es
in vec3 place, look;
in vec2 on;
in float kind, end;
in vec4 lightA, lightB;
uniform mat3 turned;
uniform vec3 moved;
uniform float reach;
uniform vec4 amount[2];
out vec3 at, facing, own, ownLook;
out float lit;
out vec2 screen;
flat out int what;
${CAMERA}

void main() {
  own = place * reach;
  ownLook = look;
  at = turned * own + moved;
  facing = turned * look;
  lit = end * ${FINE} + (dot(lightA, amount[0]) + dot(lightB, amount[1])) * ${STEP};
  screen = on / 4095.;
  what = int(kind);
  gl_Position = seen(at);
}`;

const LIGHT = `#version 300 es
precision highp float;
precision highp int;
in vec3 at, facing, own, ownLook;
in float lit;
in vec2 screen;
flat in int what;
uniform vec3 eye;
uniform float share;
uniform sampler2D before, after, grain;
out vec4 color;
${studio(LAMPS, [0.342, 0.342, 0.342])}

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }

// Stone, cut from a block: the grain goes on around the corner
float stone() {
  vec3 side = abs(ownLook);
  vec2 on = side.z > max(side.x, side.y) ? own.xy : side.y > side.x ? own.xz : own.yz;
  float large = texture(grain, on * .2625 + .13).r;
  // Two layers, one of them turned, so that the grain doesn't repeat where you can see it
  float fine = (texture(grain, on * 6.).r + texture(grain, mat2(.8, .6, -.6, .8) * on * 4.3).r) / 2.;
  return mix(.825, .845, clamp((large - .34) / .32, 0., 1.)) * mix(.96, 1., smoothstep(.29, .64, fine));
}

void main() {
  if (at.z < -.004) discard; // under the floor
  vec3 toEye = normalize(eye - at), normal = normalize(facing);
  float angle = max(dot(normal, toEye), .02);
  vec3 ray = reflect(-toEye, normal), aside = normalize(cross(normal, toEye) + 1e-5);

  // Light is stored as its root, so that dark places get the finer steps. It is white. What is blue, or a screen, gives none.
  float light = lit * lit * ${BRIGHTEST.toFixed(1)};

  vec3 c;
  if (what == 0) c = ${words([0.7305, 0.7305, 0.7991])} * stone() * light;
  else if (what == 1) c = ${words([0.007, 0.0075, 0.0116])} * light + mirror(angle, .38) * studio(ray, aside, angle, .3);
  else if (what == 2) c = ${words([0.0137, 0.0409, 1])} * (light + .45) + mirror(angle, .3) * studio(ray, aside, angle, .18);
  else {
    // The next picture pushes this one to the left, as apps do.
    vec2 on = vec2(screen.x, 1. - screen.y);
    float gone = share * share * (3. - 2. * share);
    vec3 a = textureGrad(before, vec2(on.x + gone * .3, on.y), dFdx(on), dFdy(on)).rgb * (1. - .5 * gone);
    vec3 b = textureGrad(after, vec2(on.x - 1. + gone, on.y), dFdx(on), dFdy(on)).rgb;
    c = linear(mix(a, b, step(1. - gone, on.x) * step(.001, share))) + .24 * mirror(angle, .2) * studio(ray, aside, angle, .08);
  }
  c = clamp(c, 0., 1.);
  color = vec4(mix(c * 12.92, 1.055 * pow(max(c, .0031), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.);
}`;

const FLOOR = `#version 300 es
uniform vec4 area;
out vec2 on;
${CAMERA}

void main() {
  on = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = seen(vec3(mix(area.xy, area.zw, on), 0.));
}`;

const SHADOW = `#version 300 es
precision highp float;
in vec2 on;
uniform sampler2D patterns;
uniform float amount[${SHADED}];
uniform vec2 size;
out vec4 color;

float pattern(int i) {
  vec2 place = clamp(on * vec2(128., 96.), vec2(.5), vec2(127.5, 95.5)); // not into the next pattern
  float is = texture(patterns, vec2(place.x / 128., (float(i) + place.y / 96.) / ${SHADED.toFixed(1)})).r;
  // The first one has all the shades to itself. The others take something away too.
  return (i == 0 ? (is - .02) / .48 : (is - .5) / .24) * amount[i];
}

void main() {
  float dark = 0.;
  for (int i = 0; i < ${SHADED}; i++) dark += pattern(i);
  // Something this faint is no shadow, but what is left of the noise. It would look like stains on the page.
  dark *= smoothstep(.01, .09, dark);
  // The page itself is the floor, so this only makes it darker. It is gone before the picture ends.
  vec2 edge = smoothstep(vec2(0.), vec2(.2, .12), min(gl_FragCoord.xy / size, 1. - gl_FragCoord.xy / size));
  color = vec4(vec3(0.), (1. - pow(1. - clamp(dark, 0., .97), .6)) * min(edge.x, edge.y));
}`;
