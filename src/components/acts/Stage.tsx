import type { PictureName } from '../../content/pictures.ts';
import { Picture } from '../Picture.tsx';
import type { ActName } from './acts.ts';
import { TurnHint } from './TurnHint.tsx';
import { useAct } from './useAct.ts';

type Props = {
  act: ActName;
  /** What you see there: the object when it is open. */
  alt: string;
  sizes: string;
};

/** The place where an object opens as soon as you see it, and where you can turn it. */
export function Stage({ act, alt, sizes }: Props) {
  const stage = useAct(act);
  return (
    <div className={`stage of-${act}`} ref={stage}>
      <div role="img" aria-label={alt}>
        <Picture name={`act-${act}` satisfies PictureName} alt="" sizes={sizes} />
      </div>
      <TurnHint act={act} />
    </div>
  );
}
