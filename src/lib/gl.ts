/** What the ribbon of the hero and the objects that open share: a program for the graphics card, and lamps that mirror in glass. */

export type Vector = [number, number, number];

/** Place, the point it shines at, size in meters, power in watts, color. */
export type Lamp = [place: Vector, target: Vector, size: number, watts: number, color: Vector];

/** Makes a program. The graphics card gets ready in the background, because asking for the result any earlier would hold up the page. */
export async function makeProgram(gl: WebGLRenderingContext | WebGL2RenderingContext, places: string, colors: string) {
  // Asked for first: Chrome only works in the background for what it is given after this.
  const card = gl.getExtension('KHR_parallel_shader_compile');
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, places], [gl.FRAGMENT_SHADER, colors]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error('No shader');
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  while (card && !gl.isContextLost() && !gl.getProgramParameter(program, card.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('This can’t be drawn here');
  return program;
}

/** For a shader that has `at`, the point that is looked at: what the lamps and the sky look like in a mirror. */
export function studio(lamps: Lamp[], sky: Vector) {
  return `
// The share of a soft reflection that falls on one side of an edge
float past(float x) { return .5 + .5 * x / sqrt(1. + x * x); }

// What a square lamp adds to the reflection. blur is how rough the glass is, thin how narrow it gets at a low angle.
vec3 lamp(vec3 place, vec3 u, vec3 v, float halfSize, vec3 color, vec3 ray, vec3 aside, float thin, float blur) {
  vec3 front = cross(u, v);
  float toward = dot(ray, front);
  float far = dot(place - at, front) / max(toward, .001);
  if (toward < .001 || far < 0.) return vec3(0.);
  vec3 hit = at + ray * far - place, along = cross(ray, aside);
  vec2 soft = blur * far / max(toward, .3) * max(vec2(length(vec2(dot(u, along), dot(u, aside) * thin)), length(vec2(dot(v, along), dot(v, aside) * thin))), .05);
  vec2 on = vec2(dot(hit, u), dot(hit, v)), a = (halfSize - on) / soft, b = (-halfSize - on) / soft;
  return color * (past(a.x) - past(b.x)) * (past(a.y) - past(b.y));
}

// The empty studio, seen in the glass
vec3 studio(vec3 ray, vec3 aside, float thin, float blur) {
  return ${words(sky, 3)}${lamps.map((one) => `\n    + lamp(${describe(...one)}, ray, aside, thin, blur)`).join('')};
}

// How much glass of this roughness mirrors at this angle (Karis, 2014)
float mirror(float angle, float rough) {
  vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float a = min(r.x * r.x, exp2(-9.28 * angle)) * r.x + r.y;
  return .04 * (r.z - 1.04 * a) + 1.04 * a + r.w;
}
`;
}

/** One lamp in the words of the shader. */
function describe(place: Vector, target: Vector, size: number, watts: number, color: Vector) {
  const ahead = unit(minus(target, place));
  const u = unit(cross(ahead, [0, 0, 1]));
  const bright = watts / Math.PI / size ** 2;
  return [words(place), words(u), words(cross(u, ahead)), (size / 2).toFixed(2), words(color.map((c) => c * bright) as Vector)].join(', ');
}

export function words(v: Vector, digits = 4) {
  return `vec3(${v.map((x) => x.toFixed(digits)).join(', ')})`;
}

export function minus(a: Vector, b: Vector): Vector {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function cross(a: Vector, b: Vector): Vector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function unit(v: Vector): Vector {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}
