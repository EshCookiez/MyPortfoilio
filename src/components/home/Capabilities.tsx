import { capabilities, onStage } from '../../content/home.ts';
import type { LinkTo } from '../../content/types.ts';
import { Stage } from '../acts/Stage.tsx';
import { Arrow } from '../Arrow.tsx';
import { SiteLink } from '../SiteLink.tsx';
import { SectionHead } from './SectionHead.tsx';

const sizes = '(max-width: 736px) 100vw, min(666px, 47vw)';

export function Capabilities() {
  return (
    <section className="section" aria-labelledby="build">
      <SectionHead id="build" title="What I can build" count={onStage.length + capabilities.length}>
        Five things I can make for you, each linked to something I have already built. Gray is what you have.{' '}
        <strong className="blue turns-blue">Blue is the part I add.</strong>
      </SectionHead>
      {onStage.map(({ act, alt, title, text, proof }, i) => (
        <article key={title} className="act big">
          <div className="hold">
            <div className="act-words">
              <span className="text-label">{number(i + 1)}</span>
              <h3 className="text-section">{title}</h3>
              <p className="text-intro">{text}</p>
              <Proof links={proof} />
            </div>
            <Stage act={act} alt={alt} sizes="(max-width: 736px) 100vw, min(800px, 60vw)" />
          </div>
        </article>
      ))}
      <div className="cells of-2">
        {capabilities.map(({ act, alt, title, text, proof }, i) => (
          <article key={title} className="act capability">
            <span className="text-label">{number(onStage.length + i + 1)}</span>
            <Stage act={act} alt={alt} sizes={sizes} />
            <h3 className="text-heading">{title}</h3>
            <p>{text}</p>
            <Proof links={proof} />
          </article>
        ))}
        <article className="act capability">
          <span className="text-label blue">Yours</span>
          <Stage act="yours" alt="An open box, drawn in blue lines, above an empty stone plinth" sizes={sizes} />
          <h3 className="text-heading blue">Something else in mind?</h3>
          <p>If it runs on a screen, ask. A rough idea is enough to start.</p>
          <div className="proof bare">
            <SiteLink className="button wide" to="/#contact">
              Tell me what you want to build <Arrow />
            </SiteLink>
          </div>
        </article>
      </div>
    </section>
  );
}

/** Finished work that shows it. */
function Proof({ links }: { links: LinkTo[] }) {
  return (
    <div className="proof">
      {links.map(({ label, to }) => (
        <SiteLink key={label} className="go" to={to}>
          {label} <Arrow size="short" />
        </SiteLink>
      ))}
    </div>
  );
}

function number(n: number) {
  return String(n).padStart(2, '0');
}
