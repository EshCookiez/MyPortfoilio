import type { ReactNode } from 'react';
import { forgeit, underPressure } from '../../content/home.ts';
import type { Shot } from '../../content/types.ts';
import { Picture } from '../Picture.tsx';
import { SectionHead } from './SectionHead.tsx';
import { UnderPressure } from './UnderPressure.tsx';

export function Lab() {
  return (
    <section data-theme="dark" aria-labelledby="lab">
      <div className="frame">
        <SectionHead id="lab" title="Lab" count={2}>
          Games I make to try things out.
        </SectionHead>
        <div className="projects">
          <UnderPressure />
          <article className="lab-item">
            <LabShot shot={forgeit.shot} width={672} />
            <LabText {...forgeit}>
              <span className="mark text-label soon">Not public yet</span>
            </LabText>
          </article>
        </div>
      </div>
    </section>
  );
}

export function LabShot({ shot, width }: { shot: Shot; width: number }) {
  return (
    <div className="shot">
      <Picture name={shot.picture} alt={shot.alt} focus={shot.focus} sizes={`(max-width: 736px) 100vw, (max-width: 1120px) 93vw, ${width}px`} />
    </div>
  );
}

/** The words under the picture. The children are what you can do with the game. */
export function LabText({ name, what, text, children }: Pick<typeof underPressure, 'name' | 'what' | 'text'> & { children: ReactNode }) {
  return (
    <div className="lab-text">
      <h3 className="text-heading">{name}</h3>
      <p className="text-label quiet">{what}</p>
      <p className="text-body">{text}</p>
      <div className="line-up">{children}</div>
    </div>
  );
}
