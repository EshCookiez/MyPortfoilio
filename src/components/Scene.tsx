import type { CSSProperties } from 'react';
import type { CaseId } from '../content/types.ts';
import { layersOf } from '../lib/pictures.ts';
import { Picture } from './Picture.tsx';

type Point = [x: number, y: number];

/** Where the screens stand: the two ends of the lower edge of each, as shares of the card's picture. */
const edges: Record<CaseId, { from: Point; to: Point }[]> = {
  'homes-ph': [{ from: [0.0289, 0.8733], to: [0.6318, 0.8412] }],
  pickleplay: [{ from: [0.2136, 0.6684], to: [0.8523, 0.6897] }],
  'homes-ph-mobile': [
    { from: [0.1218, 0.8012], to: [0.3322, 0.7874] },
    { from: [0.3725, 0.7202], to: [0.5904, 0.7208] },
    { from: [0.6433, 0.8354], to: [0.8695, 0.8529] },
  ],
  fitquest: [
    { from: [0.146, 0.8166], to: [0.3372, 0.8015] },
    { from: [0.3815, 0.8445], to: [0.5815, 0.8402] },
    { from: [0.63, 0.8115], to: [0.8239, 0.8225] },
  ],
};

type Props = {
  id: CaseId;
  /** What the layers show together. */
  alt: string;
  /** The part that stays visible when the frame cuts the picture, as in "40% 60%". */
  focus?: string;
  /** How wide it is on a card. Without it, this is the picture at the top of a case study. */
  sizes?: string;
};

/**
 * The picture of a project, in layers: an empty stage, the screens that stand up on it,
 * and the blue thing that falls in last. When all of it is there, it is the picture as it was rendered.
 */
export function Scene({ id, alt, focus = '50% 50%', sizes }: Props) {
  const { stage, light, spot, screens, blue } = layersOf(id, sizes);
  const [x, y] = focus.split(' ').map((share) => parseFloat(share) / 100);
  const when = sizes ? 'near' : 'now';
  return (
    <span className={sizes ? 'scene' : 'scene wide'} style={{ '--x': x, '--y': y } as CSSProperties}>
      <Picture {...stage} alt={alt} when={when} />
      <span className="lights">
        <Picture {...light} alt="" when={when} />
      </span>
      <span className="lights late">
        <Picture {...spot} alt="" when={when} />
      </span>
      {edges[id].map(({ from, to }, i) => {
        const screen = screens[i];
        return (
          screen && (
            <span key={screen.name} className="stands" style={{ ...hinge(from, to), '--turn': i } as CSSProperties}>
              <Picture {...screen} alt="" when={when} />
            </span>
          )
        );
      })}
      <span className="drops">
        <Picture {...blue} alt="" when={when} />
      </span>
    </span>
  );
}

/** The middle of the lower edge, and which way it runs. A card's picture is eight wide and five high. */
function hinge(from: Point, to: Point) {
  const [along, down] = [(to[0] - from[0]) * 8, (to[1] - from[1]) * 5];
  return {
    '--hinge': `${((from[0] + to[0]) * 50).toFixed(2)}% ${((from[1] + to[1]) * 50).toFixed(2)}%`,
    '--along': along.toFixed(3),
    '--down': down.toFixed(3),
  };
}
