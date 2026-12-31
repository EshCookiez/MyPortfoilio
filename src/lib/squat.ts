/** The rules of FitQuest's squat counter: the angle at the knee, and how long the squat took. */
const DOWN = 100;
const UP = 140;
const TOO_FAST = 700;
const TOO_SLOW = 3000;

export type Squat = {
  down: boolean;
  /** When the person went down, in milliseconds. Not known before the first move. */
  since?: number;
  count: number;
  note: string;
};

/** Takes the next look at the knee, and says what that makes of the squat. */
export function look(squat: Squat, angle: number, now: number): Squat {
  if (angle < DOWN && !squat.down) return { ...squat, down: true, since: now, note: 'Down.' };
  if (!squat.down) return squat;

  const since = squat.since ?? now;
  if (angle <= UP) return { ...squat, since };

  const time = now - since;
  const up = { ...squat, down: false, since };
  if (time < TOO_FAST) return { ...up, note: 'Too fast. Not counted.' };
  if (time > TOO_SLOW) return { ...up, note: 'Too slow. Not counted.' };
  return { ...up, count: squat.count + 1, note: 'Counted.' };
}

/** Where the parts of the figure are, for a knee that is bent by this many degrees. */
export function pose(bend: number) {
  const rad = Math.PI / 180;
  const shin = bend * 0.36 * rad;
  const thigh = bend * 0.64 * rad;
  const back = bend * 0.4 * rad;
  const arm = (80 - bend * 0.75) * rad;

  const knee = at(190 + 98 * Math.sin(shin), 334 - 98 * Math.cos(shin));
  const hip = at(knee.x - 100 * Math.sin(thigh), knee.y - 100 * Math.cos(thigh));
  const shoulder = at(hip.x + 92 * Math.sin(back), hip.y - 92 * Math.cos(back));
  const head = at(shoulder.x + 34 * Math.sin(back * 0.8), shoulder.y - 36 * Math.cos(back * 0.8));
  const hand = at(74 * Math.cos(arm), 74 * Math.sin(arm));
  const from = at(knee.x - 34 * Math.sin(shin), knee.y + 34 * Math.cos(shin));
  const to = at(knee.x - 34 * Math.sin(thigh), knee.y - 34 * Math.cos(thigh));

  return {
    knee,
    hip,
    head,
    leg: `M${dot(hip)}L${dot(knee)}L190 334l34 6`,
    body: `M${dot(hip)}L${dot(shoulder)}l${dot(hand)}`,
    arc: `M${dot(from)}A34 34 0 0 1 ${dot(to)}`,
  };
}

type Point = { x: number; y: number };

/** One decimal is enough for a drawing, and it is the same number in the finished HTML and in the browser. */
function at(x: number, y: number): Point {
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

function dot({ x, y }: Point) {
  return `${x} ${y}`;
}
