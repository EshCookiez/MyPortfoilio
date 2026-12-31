import type { CSSProperties } from 'react';
import type { Shot } from '../content/types.ts';
import { Picture } from './Picture.tsx';

/** Three phone screens as they really look, each with a line about what it does. They are folded, and flip open when you see them. */
export function Phones({ screens }: { screens: (Shot & { title: string; text: string })[] }) {
  return (
    <div className="phones">
      {screens.map(({ picture, alt, title, text }, i) => (
        <figure key={title} className="phone" style={{ '--turn': i } as CSSProperties}>
          <div className="folds">
            <div className="edge">
              <Picture name={picture} alt={alt} sizes="354px" />
            </div>
            {/* The upper half once more, and the back of it. motion.css shows them while the phone opens. */}
            <div className="lid" aria-hidden="true">
              <div className="edge">
                <Picture name={picture} alt="" sizes="354px" />
              </div>
              <div className="back" />
            </div>
          </div>
          <figcaption>
            <strong>{title}</strong>
            <span className="quiet">{text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
