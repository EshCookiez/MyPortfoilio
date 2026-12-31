import { pictures, type PictureName } from '../content/pictures.ts';
import type { CaseId } from '../content/types.ts';

/** Below this width a page may show another picture, made for phones. */
export const PHONE = '(max-width: 37.5rem)';

/** A picture, and how wide it is on the page in the words of the sizes attribute. The browser picks a file with it. */
type Shown = { name: PictureName; sizes: string; /** Another one for phones. */ phone?: { name: PictureName; sizes: string } };

/** The screens in the picture of each project. */
const SCREENS: Record<CaseId, PictureName[]> = {
  'homes-ph': ['layer-homes-ph-1'],
  pickleplay: ['layer-pickleplay-1'],
  'homes-ph-mobile': ['layer-homes-ph-mobile-1', 'layer-homes-ph-mobile-2', 'layer-homes-ph-mobile-3'],
  fitquest: ['layer-fitquest-1', 'layer-fitquest-2', 'layer-fitquest-3'],
};

/**
 * The layers of a project picture (components/Scene.tsx). On a card, sizes says how wide it is.
 * At the top of a case study the stage shows more on both sides, and the same screens stand in the middle of it. On a phone it is the card again.
 */
export function layersOf(id: CaseId, sizes?: string) {
  const back = (kind: 'stage' | 'light' | 'spot'): Shown =>
    sizes
      ? { name: `layer-${id}-${kind}`, sizes }
      : { name: `wide-${id}-${kind}`, sizes: '(max-width: 736px) 860px, min(1332px, 93vw)', phone: { name: `layer-${id}-${kind}`, sizes: '100vw' } };
  const front = (name: PictureName): Shown => ({ name, sizes: sizes ?? '(max-width: 600px) 100vw, (max-width: 736px) 688px, min(1066px, 75vw)' });
  return {
    stage: back('stage'),
    light: back('light'),
    spot: back('spot'),
    screens: SCREENS[id].map(front),
    blue: front(`layer-${id}-blue`),
  };
}

/** The files of a picture for a srcset. The browser picks one by width. */
export function files(name: PictureName) {
  const { widths, v } = pictures[name];
  return widths.map((width) => `/pictures/${name}-${width}.avif?v=${v} ${width}w`).join(', ');
}

/** Fetches the picture at the top of a case study while someone is still pointing at the link to it. */
export function fetchTopOfCase(id: CaseId) {
  const { stage, light, spot, screens, blue } = layersOf(id);
  const isPhone = matchMedia(PHONE).matches;
  for (const layer of [stage, light, spot, ...screens, blue]) {
    const { name, sizes } = (isPhone && layer.phone) || layer;
    const picture = new Image();
    picture.sizes = sizes;
    picture.srcset = files(name);
  }
}

/** A decoded picture to draw somewhere else than in the page, at least this many dots wide if there is one. */
export async function decoded(name: PictureName, width: number) {
  const { widths, v } = pictures[name];
  const file = widths.find((one) => one >= width) ?? widths[widths.length - 1];
  const load = async (path: string) => {
    const image = new Image();
    image.src = `/pictures/${path}?v=${v}`;
    await image.decode();
    return image;
  };
  return load(`${name}-${file}.avif`).catch(() => load(`${name}.webp`)); // older browsers don't know AVIF
}
